<?php
require_once __DIR__ . '/lib.php';

db()->exec('CREATE TABLE IF NOT EXISTS errores_cliente (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mensaje VARCHAR(300) NOT NULL,
    origen VARCHAR(60) NOT NULL,
    pagina VARCHAR(200) NOT NULL,
    detalle TEXT NULL,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
)');

// Formato JSON de un error registrado
function errorJson(array $f): array {
    return [
        'id' => (int)$f['id'],
        'mensaje' => $f['mensaje'],
        'origen' => $f['origen'],
        'pagina' => $f['pagina'],
        'fecha' => $f['creado_en'],
    ];
}

// GET: listar (admin) / POST: registrar
switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        exigirAdmin();
        $filas = db()->query('SELECT * FROM errores_cliente ORDER BY id DESC LIMIT 5')->fetchAll();
        $total = (int)db()->query('SELECT COUNT(*) FROM errores_cliente')->fetchColumn();
        responder(['total' => $total, 'errores' => array_map('errorJson', $filas)]);

    case 'POST':

        $recientes = (int)db()->query('SELECT COUNT(*) FROM errores_cliente WHERE creado_en > (NOW() - INTERVAL 1 MINUTE)')->fetchColumn();
        if ($recientes >= 30) fallar('Demasiados avisos de error. Intenta más tarde.', 429);
        $d = cuerpo();
        $mensaje = mb_substr(texto($d['mensaje'] ?? ''), 0, 300);
        if ($mensaje === '') fallar('Falta el mensaje del error.');
        db()->prepare('INSERT INTO errores_cliente (mensaje, origen, pagina, detalle) VALUES (?,?,?,?)')->execute([
            $mensaje,
            mb_substr(texto($d['origen'] ?? '') ?: 'aplicación', 0, 60),
            mb_substr(texto($d['pagina'] ?? ''), 0, 200),
            mb_substr(texto($d['detalle'] ?? ''), 0, 1000),
        ]);
        responder(['ok' => true], 201);

    case 'DELETE':
        exigirAdmin();
        db()->exec('DELETE FROM errores_cliente');
        responder(['ok' => true]);

    default:
        fallar('Método no permitido.', 405);
}