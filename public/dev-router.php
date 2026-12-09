<?php

/**
 * PHP built-in server router with gzip for static text assets.
 * Usage: php -S 127.0.0.1:9000 -t public public/dev-router.php
 */
$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/');
$file = __DIR__.$uri;

if ($uri !== '/' && is_file($file) && ! str_ends_with($file, '.php')) {
    $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    $types = [
        'css' => 'text/css; charset=UTF-8',
        'js' => 'application/javascript; charset=UTF-8',
        'mjs' => 'application/javascript; charset=UTF-8',
        'json' => 'application/json; charset=UTF-8',
        'svg' => 'image/svg+xml',
        'html' => 'text/html; charset=UTF-8',
        'xml' => 'application/xml',
        'txt' => 'text/plain; charset=UTF-8',
    ];

    if (isset($types[$ext]) && str_contains($_SERVER['HTTP_ACCEPT_ENCODING'] ?? '', 'gzip') && function_exists('gzencode')) {
        $raw = file_get_contents($file);
        if ($raw !== false) {
            header('Content-Type: '.$types[$ext]);
            header('Content-Encoding: gzip');
            header('Vary: Accept-Encoding');
            if (in_array($ext, ['css', 'js', 'mjs'], true)) {
                header('Cache-Control: public, max-age=31536000, immutable');
            }
            echo gzencode($raw, 6);

            return true;
        }
    }

    return false;
}

require_once __DIR__.'/index.php';
