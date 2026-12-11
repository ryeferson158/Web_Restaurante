<?php
require_once __DIR__ . '/lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') fallar('Método no permitido.', 405);

// Comprueba que Apache y MySQL respondan
$inicio = microtime(true);
db()->query('SELECT 1');
responder([
    'estado' => 'ok',
    'respuestaMs' => (int)round((microtime(true) - $inicio) * 1000),
    'hora' => date('c'),
]);