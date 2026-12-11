<?php
require_once __DIR__ . '/lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') fallar('Método no permitido.', 405);

// Datos públicos del restaurante guardados en MySQL
$c = configuracion();
responder([
    'adelantoPorPersona' => adelantoPorPersona(),
    'metodosPago' => metodosPago(),
    'pago' => ['titular' => $c['pago_titular'] ?? '', 'numero' => $c['pago_numero'] ?? ''],
    'contacto' => [
        'direccion' => $c['contacto_direccion'] ?? '',
        'telefono' => $c['contacto_telefono'] ?? '',
        'correo' => $c['contacto_correo'] ?? '',
        'horario' => $c['contacto_horario'] ?? '',
    ],
]);