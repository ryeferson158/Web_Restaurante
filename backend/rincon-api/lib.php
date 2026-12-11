<?php

require_once __DIR__ . '/config.php';

// Cabeceras CORS
$origen = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origen === ORIGEN_PERMITIDO || preg_match('#^http://(localhost|127\.0\.0\.1)(:\d+)?$#', $origen)) {
    header('Access-Control-Allow-Origin: ' . $origen);
}
header('Access-Control-Allow-Headers: Content-Type, X-Token');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Envía una respuesta JSON
function responder($datos, int $codigo = 200): void {
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

// Envía un error JSON y termina
function fallar(string $mensaje, int $codigo = 400): void {
    responder(['mensaje' => $mensaje], $codigo);
}

// Lee el JSON enviado por React
function cuerpo(): array {
    $json = json_decode(file_get_contents('php://input'), true);
    return is_array($json) ? $json : [];
}

// Conexión PDO a la base de datos
function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    try {
        $dsn = getenv('RINCON_DSN') ?: 'mysql:host=' . DB_HOST . ';dbname=' . DB_NOMBRE . ';charset=utf8mb4';
        $pdo = new PDO($dsn, getenv('RINCON_DSN') ? null : DB_USUARIO, getenv('RINCON_DSN') ? null : DB_CLAVE, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (PDOException $e) {
        fallar('No se pudo conectar a la base de datos. ¿Está encendido MySQL en XAMPP y ya importaste database.sql?', 500);
    }
    return $pdo;
}

// Lee la tabla configuracion como arreglo clave => valor
function configuracion(): array {
    static $config = null;
    if ($config === null) {
        $config = db()->query('SELECT clave, valor FROM configuracion')->fetchAll(PDO::FETCH_KEY_PAIR);
    }
    return $config;
}

function metodosPago(): array {
    return array_values(array_filter(array_map('trim', explode(',', configuracion()['metodos_pago'] ?? ''))));
}

function adelantoPorPersona(): int {
    return (int)(configuracion()['adelanto_por_persona'] ?? 10);
}

// Indica si la petición trae un token válido
function esAdmin(): bool {
    $token = $_SERVER['HTTP_X_TOKEN'] ?? '';
    if ($token === '') return false;
    $q = db()->prepare('SELECT id FROM usuarios WHERE token = ?');
    $q->execute([$token]);
    if ($q->fetch()) return true;
    fallar('Tu sesión expiró. Vuelve a iniciar sesión.', 401);
}

// Bloquea la petición si no es administrador
function exigirAdmin(): void {
    if (!esAdmin()) fallar('Solo el administrador puede hacer esto.', 401);
}

// Limpia un texto recibido
function texto($valor): string {
    return trim((string)($valor ?? ''));
}

// Obtiene el id enviado en la URL
function idDeLaUrl(): int {
    return (int)($_GET['id'] ?? 0);
}

// Convierte "13:30" a minutos
function aMinutos(string $hora): int {
    [$h, $m] = array_map('intval', explode(':', $hora));
    return $h * 60 + $m;
}