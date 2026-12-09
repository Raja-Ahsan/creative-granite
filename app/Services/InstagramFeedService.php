<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class InstagramFeedService
{
    public const CACHE_KEY = 'instagram.feed.posts';

    public const LOCAL_DIR = 'instagram/api';

    /**
     * Latest Instagram posts for the homepage grid.
     * Falls back to an empty array when the API is not configured or fails.
     *
     * @return list<array{src: string, alt: string, url: string}>
     */
    public function getPosts(int $limit = 8, bool $persistLocal = false): array
    {
        if (! $this->isConfigured()) {
            return [];
        }

        $ttlMinutes = max(5, (int) config('services.instagram.cache_minutes', 60));
        $cacheKey = self::CACHE_KEY.($persistLocal ? '.local' : '');

        return Cache::remember($cacheKey, now()->addMinutes($ttlMinutes), function () use ($limit, $persistLocal) {
            try {
                return $this->fetchFromApi($limit, $persistLocal);
            } catch (Throwable $e) {
                Log::warning('Instagram feed fetch failed.', [
                    'message' => $e->getMessage(),
                ]);

                return [];
            }
        });
    }

    public function isConfigured(): bool
    {
        return filled(config('services.instagram.access_token'));
    }

    public static function clearCache(): void
    {
        Cache::forget(self::CACHE_KEY);
        Cache::forget(self::CACHE_KEY.'.local');
    }

    /**
     * Force a fresh pull from Instagram and store it in cache.
     *
     * @return list<array{src: string, alt: string, url: string}>
     */
    public function refresh(int $limit = 8, bool $persistLocal = false): array
    {
        self::clearCache();

        return $this->getPosts($limit, $persistLocal);
    }

    /**
     * @return list<array{src: string, alt: string, url: string}>
     */
    private function fetchFromApi(int $limit, bool $persistLocal = false): array
    {
        $token = (string) config('services.instagram.access_token');
        $userId = config('services.instagram.user_id');
        $fields = 'id,caption,media_type,media_url,permalink,thumbnail_url,timestamp';

        // Instagram Login tokens use graph.instagram.com / me
        // Facebook Page tokens use graph.facebook.com / {ig-user-id}
        if (filled($userId)) {
            $endpoint = 'https://graph.facebook.com/v21.0/'.$userId.'/media';
        } else {
            $endpoint = 'https://graph.instagram.com/v21.0/me/media';
        }

        $response = Http::timeout(15)
            ->acceptJson()
            ->get($endpoint, [
                'fields' => $fields,
                'limit' => max($limit * 2, 12),
                'access_token' => $token,
            ]);

        if (! $response->successful()) {
            throw new \RuntimeException(
                'Instagram API error: '.$response->status().' '.$response->body()
            );
        }

        $items = $response->json('data') ?? [];
        $posts = [];
        $optimizer = app(ImageOptimizationService::class);

        foreach ($items as $item) {
            $mediaType = $item['media_type'] ?? '';
            $remoteSrc = null;

            if ($mediaType === 'IMAGE' || $mediaType === 'CAROUSEL_ALBUM') {
                $remoteSrc = $item['media_url'] ?? null;
            } elseif ($mediaType === 'VIDEO') {
                $remoteSrc = $item['thumbnail_url'] ?? $item['media_url'] ?? null;
            }

            if (! filled($remoteSrc)) {
                continue;
            }

            $caption = trim((string) ($item['caption'] ?? ''));
            $alt = $caption !== ''
                ? Str::limit($caption, 120)
                : 'Creative Granite & Design on Instagram';

            $src = $remoteSrc;
            if ($persistLocal) {
                $local = $this->downloadAndOptimize((string) $item['id'], $remoteSrc, $optimizer);
                if ($local) {
                    $src = $local;
                }
            }

            $posts[] = [
                'src' => $src,
                'alt' => $alt,
                'url' => $item['permalink'] ?? (config('services.instagram.profile_url') ?: '#'),
            ];

            if (count($posts) >= $limit) {
                break;
            }
        }

        return $posts;
    }

    private function downloadAndOptimize(string $mediaId, string $remoteUrl, ImageOptimizationService $optimizer): ?string
    {
        try {
            $response = Http::timeout(30)->get($remoteUrl);
            if (! $response->successful()) {
                return null;
            }

            $bytes = $response->body();
            if ($bytes === '') {
                return null;
            }

            $ext = $this->guessExtension($remoteUrl, $response->header('Content-Type'));
            $relative = self::LOCAL_DIR.'/'.$mediaId.'.'.$ext;
            Storage::disk('public')->put($relative, $bytes);
            $optimizer->optimizeRelativePath($relative, createVariants: true, capLongEdge: true);

            return '/storage/'.$relative;
        } catch (Throwable $e) {
            Log::warning('Instagram media download failed.', [
                'media_id' => $mediaId,
                'message' => $e->getMessage(),
            ]);

            return null;
        }
    }

    private function guessExtension(string $url, ?string $contentType): string
    {
        $pathExt = strtolower(pathinfo(parse_url($url, PHP_URL_PATH) ?: '', PATHINFO_EXTENSION));
        if (in_array($pathExt, ['jpg', 'jpeg', 'png', 'webp', 'gif'], true)) {
            return $pathExt === 'jpeg' ? 'jpg' : $pathExt;
        }

        $contentType = strtolower((string) $contentType);
        if (str_contains($contentType, 'png')) {
            return 'png';
        }
        if (str_contains($contentType, 'webp')) {
            return 'webp';
        }
        if (str_contains($contentType, 'gif')) {
            return 'gif';
        }

        return 'jpg';
    }
}
