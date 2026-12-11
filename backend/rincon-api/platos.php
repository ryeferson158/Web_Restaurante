<?php
require_once __DIR__ . '/lib.php';

const CATEGORIAS = ['Platos de Fondo', 'Entradas', 'Postres', 'Bebidas'];

// Formato JSON de un plato
function platoJson(array $f): array {
    return [
        'id' => (int)$f['id'],
        'nombre' => $f['nombre'],
        'categoria' => $f['categoria'],
        'precio' => (float)$f['precio'],
        'descripcion' => $f['descripcion'],
        'imagen' => $f['imagen'],
        'disponible' => (bool)$f['disponible'],
    ];
}

// Busca un plato por id
function buscarPlato(int $id): ?array {
    $q = db()->prepare('SELECT * FROM platos WHERE id = ?');
    $q->execute([$id]);
    return $q->fetch() ?: null;
}

// CRUD de platos
switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        responder(array_map('platoJson', db()->query('SELECT * FROM platos ORDER BY id')->fetchAll()));

    case 'POST':
        exigirAdmin();
        $d = cuerpo();
        $nombre = texto($d['nombre'] ?? '');
        $categoria = texto($d['categoria'] ?? '');
        $precio = (float)($d['precio'] ?? 0);
        $descripcion = texto($d['descripcion'] ?? '');
        $imagen = texto($d['imagen'] ?? '') ?: '/imagen/plato1.jpg';
        if ($nombre === '' || $descripcion === '' || $precio <= 0) fallar('Completa el nombre, un precio mayor a 0 y la descripción.');
        if (!in_array($categoria, CATEGORIAS, true)) fallar('Categoría no válida.');
        if (strlen($imagen) > 700000) fallar('La imagen es demasiado pesada.');
        db()->prepare('INSERT INTO platos (nombre, categoria, precio, descripcion, imagen, disponible) VALUES (?,?,?,?,?,1)')
            ->execute([$nombre, $categoria, $precio, $descripcion, $imagen]);
        responder(platoJson(buscarPlato((int)db()->lastInsertId())), 201);

    case 'PUT':

        exigirAdmin();
        $id = idDeLaUrl();
        $actual = buscarPlato($id);
        if (!$actual) fallar('El plato no existe.', 404);
        $d = cuerpo();
        $nuevaImagen = array_key_exists('imagen', $d) ? texto($d['imagen']) : '';
        $p = [
            'nombre' => array_key_exists('nombre', $d) ? texto($d['nombre']) : $actual['nombre'],
            'categoria' => array_key_exists('categoria', $d) ? texto($d['categoria']) : $actual['categoria'],
            'precio' => array_key_exists('precio', $d) ? (float)$d['precio'] : (float)$actual['precio'],
            'descripcion' => array_key_exists('descripcion', $d) ? texto($d['descripcion']) : $actual['descripcion'],
            'imagen' => $nuevaImagen !== '' ? $nuevaImagen : $actual['imagen'],
            'disponible' => array_key_exists('disponible', $d) ? (empty($d['disponible']) ? 0 : 1) : (int)$actual['disponible'],
        ];
        if ($p['nombre'] === '' || $p['descripcion'] === '' || $p['precio'] <= 0) fallar('Completa el nombre, un precio mayor a 0 y la descripción.');
        if (!in_array($p['categoria'], CATEGORIAS, true)) fallar('Categoría no válida.');
        if (strlen($p['imagen']) > 700000) fallar('La imagen es demasiado pesada.');
        db()->prepare('UPDATE platos SET nombre=?, categoria=?, precio=?, descripcion=?, imagen=?, disponible=? WHERE id=?')
            ->execute([$p['nombre'], $p['categoria'], $p['precio'], $p['descripcion'], $p['imagen'], $p['disponible'], $id]);
        responder(platoJson(buscarPlato($id)));

    case 'DELETE':
        exigirAdmin();
        $id = idDeLaUrl();
        if (!buscarPlato($id)) fallar('El plato no existe.', 404);
        db()->prepare('DELETE FROM platos WHERE id = ?')->execute([$id]);
        responder(['ok' => true]);

    default:
        fallar('Método no permitido.', 405);
}