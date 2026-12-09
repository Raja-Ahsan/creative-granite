<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Gzip text responses when the web server does not (e.g. `php artisan serve`).
 * Apache/Nginx should still enable mod_deflate / gzip for static assets.
 */
class GzipEncodeResponse
{
    public function handle(Request $request, Closure $next): Response
    {
        /** @var Response $response */
        $response = $next($request);

        // Staging/production should use Apache/Nginx compression — avoid double-gzip bugs.
        if (! app()->environment(['local', 'development'])) {
            return $response;
        }

        if ($response instanceof BinaryFileResponse || $response instanceof StreamedResponse) {
            return $response;
        }

        if ($response->headers->has('Content-Encoding')) {
            return $response;
        }

        $accept = (string) $request->header('Accept-Encoding', '');
        if (! str_contains($accept, 'gzip') || ! function_exists('gzencode')) {
            return $response;
        }

        $contentType = (string) $response->headers->get('Content-Type', '');
        $compressible = $contentType === ''
            || str_contains($contentType, 'text/')
            || str_contains($contentType, 'json')
            || str_contains($contentType, 'javascript')
            || str_contains($contentType, 'xml');

        if (! $compressible) {
            return $response;
        }

        $content = $response->getContent();
        if (! is_string($content) || strlen($content) < 1024) {
            return $response;
        }

        $encoded = gzencode($content, 6);
        if ($encoded === false) {
            return $response;
        }

        $response->setContent($encoded);
        $response->headers->set('Content-Encoding', 'gzip');
        $response->headers->set('Vary', 'Accept-Encoding');
        $response->headers->remove('Content-Length');

        return $response;
    }
}
