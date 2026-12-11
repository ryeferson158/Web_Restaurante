<?php
require_once __DIR__ . '/lib.php';

$metodo = $_SERVER['REQUEST_METHOD'];

// Inicia sesión
if ($metodo === 'POST') {
    $d = cuerpo();
    $q = db()->prepare('SELECT id, clave_hash FROM usuarios WHERE usuario = ?');
    $q->execute([texto($d['usuario'] ?? '')]);
    $u = $q->fetch();

    if (!$u || !password_verify((string)($d['clave'] ?? ''), $u['clave_hash'])) {
        fallar('Usuario o clave incorrectos.', 401);
    }
    $token = bin2hex(random_bytes(16));
    db()->prepare('UPDATE usuarios SET token = ? WHERE id = ?')->execute([$token, $u['id']]);
    responder(['token' => $token]);
}

// Cierra sesión
if ($metodo === 'DELETE') {
    $token = $_SERVER['HTTP_X_TOKEN'] ?? '';
    db()->prepare('UPDATE usuarios SET token = NULL WHERE token = ?')->execute([$token]);
    responder(['ok' => true]);
}

fallar('Método no permitido.', 405);