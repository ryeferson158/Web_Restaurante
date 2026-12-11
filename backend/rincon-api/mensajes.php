<?php
require_once __DIR__ . '/lib.php';

// Formato JSON de un mensaje de contacto
function mensajeJson(array $f): array {
    return [
        'id' => (int)$f['id'],
        'nombre' => $f['nombre'],
        'correo' => $f['correo'],
        'mensaje' => $f['mensaje'],
        'fecha' => $f['creado_en'],
    ];
}

// POST: enviar (público) / GET: leer (admin)
switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        exigirAdmin();
        $filas = db()->query('SELECT * FROM mensajes_contacto ORDER BY id DESC')->fetchAll();
        responder(array_map('mensajeJson', $filas));

    case 'POST':
        $d = cuerpo();
        $nombre = mb_substr(texto($d['nombre'] ?? ''), 0, 80);
        $correo = mb_substr(texto($d['correo'] ?? ''), 0, 120);
        $mensaje = mb_substr(texto($d['mensaje'] ?? ''), 0, 1000);
        if ($nombre === '' || $mensaje === '') fallar('Escribe tu nombre y tu mensaje.');
        if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) fallar('Escribe un correo válido.');
        db()->prepare('INSERT INTO mensajes_contacto (nombre, correo, mensaje) VALUES (?,?,?)')
            ->execute([$nombre, $correo, $mensaje]);
        responder(['ok' => true], 201);

    default:
        fallar('Método no permitido.', 405);
}