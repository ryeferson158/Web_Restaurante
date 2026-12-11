<?php
require_once __DIR__ . '/lib.php';

// Formato JSON de una opinión
function opinionJson(array $f): array {
    return [
        'id' => (int)$f['id'],
        'nombre' => $f['nombre'],
        'puntuacion' => (int)$f['puntuacion'],
        'sinAyuda' => (bool)$f['sin_ayuda'],
        'comentario' => $f['comentario'],
        'fecha' => $f['creada_en'],
    ];
}

// POST: enviar (público) / GET: leer (admin)
switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        exigirAdmin();
        $filas = db()->query('SELECT * FROM opiniones ORDER BY id DESC')->fetchAll();
        responder(array_map('opinionJson', $filas));

    case 'POST':
        $d = cuerpo();
        $nombre = mb_substr(texto($d['nombre'] ?? ''), 0, 80) ?: 'Anónimo';
        $puntuacion = (int)($d['puntuacion'] ?? 0);
        $comentario = mb_substr(texto($d['comentario'] ?? ''), 0, 500);
        if ($puntuacion < 1 || $puntuacion > 5) fallar('Elige una puntuación de 1 a 5.');
        db()->prepare('INSERT INTO opiniones (nombre, puntuacion, sin_ayuda, comentario) VALUES (?,?,?,?)')
            ->execute([$nombre, $puntuacion, empty($d['sinAyuda']) ? 0 : 1, $comentario]);
        responder(['ok' => true], 201);

    default:
        fallar('Método no permitido.', 405);
}