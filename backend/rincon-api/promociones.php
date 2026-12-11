<?php
require_once __DIR__ . '/lib.php';

// Formato JSON de una promoción
function promoJson(array $f): array {
    return [
        'id' => (int)$f['id'],
        'nombre' => $f['nombre'],
        'precio' => (float)$f['precio'],
        'descripcion' => $f['descripcion'],
        'imagen' => $f['imagen'],
    ];
}

// CRUD de promociones
switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        responder(array_map('promoJson', db()->query('SELECT * FROM promociones ORDER BY id')->fetchAll()));

    case 'POST':
        exigirAdmin();
        $d = cuerpo();
        $nombre = texto($d['nombre'] ?? '');
        $precio = (float)($d['precio'] ?? 0);
        $descripcion = texto($d['descripcion'] ?? '');
        $imagen = texto($d['imagen'] ?? '') ?: '/imagen/promocion1.jpg';
        if ($nombre === '' || $descripcion === '' || $precio <= 0) fallar('Completa el nombre, un precio mayor a 0 y la descripción.');
        if (strlen($imagen) > 700000) fallar('La imagen es demasiado pesada.');
        db()->prepare('INSERT INTO promociones (nombre, precio, descripcion, imagen) VALUES (?,?,?,?)')
            ->execute([$nombre, $precio, $descripcion, $imagen]);
        $q = db()->prepare('SELECT * FROM promociones WHERE id = ?');
        $q->execute([(int)db()->lastInsertId()]);
        responder(promoJson($q->fetch()), 201);

    case 'PUT':
        exigirAdmin();
        $id = idDeLaUrl();
        $q = db()->prepare('SELECT * FROM promociones WHERE id = ?');
        $q->execute([$id]);
        $actual = $q->fetch();
        if (!$actual) fallar('La promoción no existe.', 404);
        $d = cuerpo();
        $nuevaImagen = array_key_exists('imagen', $d) ? texto($d['imagen']) : '';
        $p = [
            'nombre' => array_key_exists('nombre', $d) ? texto($d['nombre']) : $actual['nombre'],
            'precio' => array_key_exists('precio', $d) ? (float)$d['precio'] : (float)$actual['precio'],
            'descripcion' => array_key_exists('descripcion', $d) ? texto($d['descripcion']) : $actual['descripcion'],
            'imagen' => $nuevaImagen !== '' ? $nuevaImagen : $actual['imagen'],
        ];
        if ($p['nombre'] === '' || $p['descripcion'] === '' || $p['precio'] <= 0) fallar('Completa el nombre, un precio mayor a 0 y la descripción.');
        if (strlen($p['imagen']) > 700000) fallar('La imagen es demasiado pesada.');
        db()->prepare('UPDATE promociones SET nombre=?, precio=?, descripcion=?, imagen=? WHERE id=?')
            ->execute([$p['nombre'], $p['precio'], $p['descripcion'], $p['imagen'], $id]);
        $q->execute([$id]);
        responder(promoJson($q->fetch()));

    case 'DELETE':
        exigirAdmin();
        $id = idDeLaUrl();
        $q = db()->prepare('SELECT id FROM promociones WHERE id = ?');
        $q->execute([$id]);
        if (!$q->fetch()) fallar('La promoción no existe.', 404);
        db()->prepare('DELETE FROM promociones WHERE id = ?')->execute([$id]);
        responder(['ok' => true]);

    default:
        fallar('Método no permitido.', 405);
}