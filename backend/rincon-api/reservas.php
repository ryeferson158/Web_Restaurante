<?php
require_once __DIR__ . '/lib.php';

const DURACION_MIN = 90;
const APERTURA_MIN = 9 * 60;
const CIERRE_MIN = 22 * 60;

// Formato JSON de una reserva (sin datos personales si no es completa)
function reservaJson(array $f, bool $completa): array {
    $r = [
        'id' => (int)$f['id'],
        'fecha' => $f['fecha'],
        'hora' => $f['hora'],
        'personas' => (int)$f['personas'],
        'mesa' => (int)$f['mesa_id'],
        'estado' => $f['estado'],
    ];
    if ($completa) {
        $r['cliente'] = $f['cliente'];
        $r['telefono'] = $f['telefono'];
        $r['correo'] = $f['correo'];
        $r['comentarios'] = $f['comentarios'];
        $r['pago'] = [
            'monto' => (float)$f['pago_monto'],
            'metodo' => $f['pago_metodo'],
            'operacion' => $f['pago_operacion'],
            'estado' => $f['pago_estado'],
        ];
    }
    return $r;
}

// Busca una reserva por id
function buscarReserva(int $id): ?array {
    $q = db()->prepare('SELECT * FROM reservas WHERE id = ?');
    $q->execute([$id]);
    return $q->fetch() ?: null;
}

// Valida horario, mesa, capacidad y cruces
function validarReserva(array $r, int $excluirId = 0, bool $permitirPasado = false): ?string {
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $r['fecha']) || !strtotime($r['fecha'])) return 'La fecha no es válida.';
    if (!$permitirPasado && $r['fecha'] < date('Y-m-d')) return 'No se puede reservar en una fecha pasada.';
    if (!preg_match('/^\d{2}:\d{2}$/', $r['hora'])) return 'Elige la hora de llegada.';

    $inicio = aMinutos($r['hora']);
    if ($inicio < APERTURA_MIN || $inicio + DURACION_MIN > CIERRE_MIN || $inicio % 30 !== 0) {
        return 'Esa hora está fuera del horario de atención (09:00 a 22:00, cada 30 minutos).';
    }
    if ($r['personas'] < 1 || $r['personas'] > 6) return 'El número de personas debe estar entre 1 y 6.';

    $q = db()->prepare('SELECT * FROM mesas WHERE id = ?');
    $q->execute([$r['mesa']]);
    $mesa = $q->fetch();
    if (!$mesa) return 'Elige una mesa.';
    if ($mesa['estado'] !== 'Disponible') return "{$mesa['nombre']} no está disponible ({$mesa['estado']}). Elige otra mesa.";
    if ($r['personas'] > (int)$mesa['capacidad']) return "{$mesa['nombre']} solo admite {$mesa['capacidad']} personas.";

    $q = db()->prepare("SELECT hora FROM reservas WHERE mesa_id = ? AND fecha = ? AND estado <> 'Cancelada' AND id <> ?");
    $q->execute([$r['mesa'], $r['fecha'], $excluirId]);
    foreach ($q->fetchAll() as $otra) {
        $o = aMinutos($otra['hora']);
        if ($inicio < $o + DURACION_MIN && $o < $inicio + DURACION_MIN) {
            return "{$mesa['nombre']} ya está ocupada a esa hora (cada reserva dura 1 h 30 min). Elige otra mesa u otro horario.";
        }
    }
    return null;
}

// Datos de la reserva ya limpios
function leerReserva(array $d): array {
    return [
        'cliente' => texto($d['cliente'] ?? ''),
        'telefono' => texto($d['telefono'] ?? ''),
        'correo' => texto($d['correo'] ?? ''),
        'fecha' => texto($d['fecha'] ?? ''),
        'hora' => texto($d['hora'] ?? ''),
        'personas' => (int)($d['personas'] ?? 0),
        'mesa' => (int)($d['mesa'] ?? 0),
        'comentarios' => mb_substr(texto($d['comentarios'] ?? ''), 0, 500),
    ];
}

// Valida los datos de contacto
function validarContacto(array $r): ?string {
    if (mb_strlen($r['cliente']) < 3) return 'Escribe tu nombre completo.';
    if (!preg_match('/^[0-9 +]{7,15}$/', $r['telefono'])) return 'El teléfono no es válido.';
    if (!filter_var($r['correo'], FILTER_VALIDATE_EMAIL)) return 'El correo no es válido.';
    return null;
}

// CRUD de reservas
switch ($_SERVER['REQUEST_METHOD']) {

    case 'GET':
        $admin = esAdmin();
        $filas = db()->query('SELECT * FROM reservas ORDER BY fecha, hora')->fetchAll();
        responder(array_map(fn($f) => reservaJson($f, $admin), $filas));

    case 'POST':
        $admin = esAdmin();
        $d = cuerpo();
        $r = leerReserva($d);
        if ($error = validarContacto($r)) fallar($error);
        if ($error = validarReserva($r)) fallar($error, 409);

        $metodo = texto($d['metodo'] ?? '');
        $operacion = texto($d['operacion'] ?? '');
        if (!in_array($metodo, metodosPago(), true) || $operacion === '') {
            fallar('Escribe el código de operación de tu pago de adelanto.');
        }

        $confirmada = $admin && ($d['estado'] ?? '') === 'Confirmada';

        db()->prepare('INSERT INTO reservas
            (cliente, telefono, correo, fecha, hora, personas, mesa_id, comentarios, estado,
             pago_monto, pago_metodo, pago_operacion, pago_estado)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)')
            ->execute([
                $r['cliente'], $r['telefono'], $r['correo'], $r['fecha'], $r['hora'], $r['personas'], $r['mesa'],
                $r['comentarios'], $confirmada ? 'Confirmada' : 'Pendiente',
                $r['personas'] * adelantoPorPersona(), $metodo, $operacion,
                $confirmada ? 'Verificado' : 'Por verificar',
            ]);
        responder(reservaJson(buscarReserva((int)db()->lastInsertId()), $admin), 201);

    case 'PUT':
        exigirAdmin();
        $id = idDeLaUrl();
        $actual = buscarReserva($id);
        if (!$actual) fallar('La reserva no existe.', 404);
        $d = cuerpo();
        $accion = $d['accion'] ?? '';

        if ($accion === 'verificar_pago') {
            db()->prepare("UPDATE reservas SET pago_estado = 'Verificado' WHERE id = ?")->execute([$id]);
        } elseif ($accion === 'estado') {
            $nuevo = $d['estado'] ?? '';
            if (!in_array($nuevo, ['Pendiente', 'Confirmada', 'Cancelada'], true)) fallar('Estado no válido.');
            if ($nuevo === 'Confirmada' && $actual['pago_estado'] !== 'Verificado') {
                fallar('Primero verifica el pago del adelanto.', 409);
            }
            db()->prepare('UPDATE reservas SET estado = ? WHERE id = ?')->execute([$nuevo, $id]);
        } elseif ($accion === 'editar') {
            if (!in_array($actual['estado'], ['Pendiente', 'Confirmada'], true)) fallar('Esta reserva ya no se puede editar.', 409);
            $r = leerReserva($d);
            if ($error = validarContacto($r)) fallar($error);
            if ($error = validarReserva($r, $id, true)) fallar($error, 409);
            db()->prepare('UPDATE reservas SET cliente=?, telefono=?, correo=?, fecha=?, hora=?, personas=?, mesa_id=?, comentarios=? WHERE id=?')
                ->execute([$r['cliente'], $r['telefono'], $r['correo'], $r['fecha'], $r['hora'], $r['personas'], $r['mesa'], $r['comentarios'], $id]);
        } else {
            fallar('Acción no válida.');
        }
        responder(reservaJson(buscarReserva($id), true));

    default:
        fallar('Método no permitido.', 405);
}