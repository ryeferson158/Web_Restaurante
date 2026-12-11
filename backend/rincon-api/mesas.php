<?php
require_once __DIR__ . '/lib.php';

const ESTADOS_MESA = ['Disponible', 'Mantenimiento', 'Dañada', 'Fuera de servicio'];

// Formato JSON de una mesa
function mesaJson(array $f): array {
    return [
        'id' => (int)$f['id'],
        'nombre' => $f['nombre'],
        'capacidad' => (int)$f['capacidad'],
        'zona' => $f['zona'],
        'estado' => $f['estado'],
    ];
}

// Busca una mesa por id
function buscarMesa(int $id): ?array {
    $q = db()->prepare('SELECT * FROM mesas WHERE id = ?');
    $q->execute([$id]);
    return $q->fetch() ?: null;
}

// Valida los datos de una mesa
function validarMesa(array $m, int $idActual = 0): ?string {
    if ($m['nombre'] === '' || $m['zona'] === '') return 'Completa el nombre y la zona.';
    if ($m['capacidad'] < 1 || $m['capacidad'] > 20) return 'La capacidad debe estar entre 1 y 20.';
    if (!in_array($m['estado'], ESTADOS_MESA, true)) return 'Estado de mesa no válido.';
    $q = db()->prepare('SELECT id FROM mesas WHERE LOWER(nombre) = LOWER(?) AND id <> ?');
    $q->execute([$m['nombre'], $idActual]);
    if ($q->fetch()) return 'Ya existe una mesa con ese nombre.';
    return null;
}

// Reservas activas de una mesa
function reservasVigentes(int $idMesa): array {
    $q = db()->prepare("SELECT personas FROM reservas WHERE mesa_id = ? AND estado IN ('Pendiente','Confirmada')");
    $q->execute([$idMesa]);
    return $q->fetchAll();
}

// CRUD de mesas
switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        $filas = db()->query('SELECT * FROM mesas ORDER BY id')->fetchAll();
        responder(array_map('mesaJson', $filas));

    case 'POST':
        exigirAdmin();
        $d = cuerpo();
        $m = ['nombre' => texto($d['nombre'] ?? ''), 'capacidad' => (int)($d['capacidad'] ?? 0),
              'zona' => texto($d['zona'] ?? ''), 'estado' => texto($d['estado'] ?? 'Disponible')];
        if ($error = validarMesa($m)) fallar($error);
        db()->prepare('INSERT INTO mesas (nombre, capacidad, zona, estado) VALUES (?,?,?,?)')
            ->execute([$m['nombre'], $m['capacidad'], $m['zona'], $m['estado']]);
        responder(mesaJson(buscarMesa((int)db()->lastInsertId())), 201);

    case 'PUT':
        exigirAdmin();
        $id = idDeLaUrl();
        $actual = buscarMesa($id);
        if (!$actual) fallar('La mesa no existe.', 404);
        $d = cuerpo();

        $m = [
            'nombre' => array_key_exists('nombre', $d) ? texto($d['nombre']) : $actual['nombre'],
            'capacidad' => array_key_exists('capacidad', $d) ? (int)$d['capacidad'] : (int)$actual['capacidad'],
            'zona' => array_key_exists('zona', $d) ? texto($d['zona']) : $actual['zona'],
            'estado' => array_key_exists('estado', $d) ? texto($d['estado']) : $actual['estado'],
        ];
        if ($error = validarMesa($m, $id)) fallar($error);
        foreach (reservasVigentes($id) as $r) {
            if ((int)$r['personas'] > $m['capacidad']) fallar('Hay reservas vigentes con más personas que esa capacidad.', 409);
        }
        db()->prepare('UPDATE mesas SET nombre=?, capacidad=?, zona=?, estado=? WHERE id=?')
            ->execute([$m['nombre'], $m['capacidad'], $m['zona'], $m['estado'], $id]);
        responder(mesaJson(buscarMesa($id)));

    case 'DELETE':
        exigirAdmin();
        $id = idDeLaUrl();
        if (!buscarMesa($id)) fallar('La mesa no existe.', 404);
        if (count(reservasVigentes($id)) > 0) {
            fallar('No se puede eliminar: tiene reservas pendientes o confirmadas. Anúlalas primero o cambia el estado de la mesa.', 409);
        }
        db()->prepare('DELETE FROM mesas WHERE id = ?')->execute([$id]);
        responder(['ok' => true]);

    default:
        fallar('Método no permitido.', 405);
}