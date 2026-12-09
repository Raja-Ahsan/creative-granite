<?php

namespace App\Support;

final class ServiceUrl
{
    /**
     * Top-level path segments that must never be claimed by a service slug.
     *
     * @return list<string>
     */
    public static function reservedSegments(): array
    {
        return [
            'admin',
            'api',
            'build',
            'confirm-password',
            'contact',
            'dashboard',
            'download-storage',
            'email',
            'estimate-request',
            'forgot-password',
            'gallery',
            'horizon',
            'livewire',
            'login',
            'logout',
            'materials',
            'password',
            'process',
            'products',
            'profile',
            'register',
            'remnants',
            'reset-password',
            'sanctum',
            'services',
            'sitemap.xml',
            'storage',
            'telescope',
            'up',
            'verify-email',
            'warranty-request',
            'work',
        ];
    }

    public static function isReserved(string $slug): bool
    {
        return in_array(strtolower(trim($slug)), self::reservedSegments(), true);
    }

    public static function path(string $slug): string
    {
        return '/'.ltrim($slug, '/');
    }

    public static function url(string $slug): string
    {
        return url(self::path($slug));
    }

    /**
     * Laravel route where() constraint for root-level service slugs.
     */
    public static function routeConstraint(): string
    {
        $reserved = implode('|', array_map(
            static fn (string $segment): string => preg_quote($segment, '/'),
            self::reservedSegments()
        ));

        return '^(?!('.$reserved.')$)[A-Za-z0-9\-]+$';
    }
}
