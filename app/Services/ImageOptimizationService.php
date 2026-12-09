<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

class ImageOptimizationService
{
    public const WIDTHS = [400, 800, 1200, 1600];

    public const WEBP_QUALITY = 78;

    public const JPEG_QUALITY = 82;

    public const PNG_COMPRESSION = 7;

    public const MAX_LONG_EDGE = 2400;

    public const MANIFEST_RELATIVE = 'image-variants.json';

    /**
     * Store an uploaded image on the public disk and generate WebP + responsive variants.
     */
    public function storePublicImage(UploadedFile $file, string $directory): string
    {
        $path = $file->store($directory, 'public');
        $this->optimizeRelativePath($path, createVariants: true, capLongEdge: true);

        return '/storage/'.$path;
    }

    /**
     * Optimize a relative path on the public disk (e.g. site/foo.jpg).
     */
    public function optimizeRelativePath(string $relativePath, bool $createVariants = true, bool $capLongEdge = false): bool
    {
        $relativePath = ltrim(str_replace('\\', '/', $relativePath), '/');

        if ($this->isDerivativePath($relativePath)) {
            return false;
        }

        $absolute = Storage::disk('public')->path($relativePath);

        return $this->optimizeAbsolutePath($absolute, $createVariants, $capLongEdge);
    }

    /**
     * Optimize a public URL/path like /storage/site/foo.jpg.
     */
    public function optimizeStorageUrl(string $url, bool $createVariants = true, bool $capLongEdge = false): bool
    {
        if (! str_starts_with($url, '/storage/')) {
            return false;
        }

        return $this->optimizeRelativePath(substr($url, strlen('/storage/')), $createVariants, $capLongEdge);
    }

    public function optimizeAbsolutePath(string $absolutePath, bool $createVariants = true, bool $capLongEdge = false): bool
    {
        if (! is_file($absolutePath) || ! $this->isSupportedImage($absolutePath)) {
            return false;
        }

        if ($this->isDerivativePath($absolutePath)) {
            return false;
        }

        try {
            $image = $this->loadImage($absolutePath);
            if ($image === null) {
                return false;
            }

            $width = imagesx($image);
            $height = imagesy($image);

            // Re-encode the original only when capping resizes it, or on first optimize
            // (no WebP sibling yet) so EXIF/metadata is stripped without repeated JPEG loss.
            $wroteOriginal = false;
            if ($capLongEdge) {
                $capped = $this->capLongEdge($image, $width, $height, self::MAX_LONG_EDGE);
                if ($capped !== $image) {
                    imagedestroy($image);
                    $image = $capped['image'];
                    $width = $capped['width'];
                    $height = $capped['height'];
                    $this->writeImage($image, $absolutePath);
                    $wroteOriginal = true;
                }
            }

            $webpSiblingPath = $this->webpPath($absolutePath);
            if (! $wroteOriginal && ! is_file($webpSiblingPath)) {
                $this->writeImage($image, $absolutePath);
            }

            $this->writeWebpSibling($image, $absolutePath);

            $createdWidths = [];
            if ($createVariants) {
                foreach (self::WIDTHS as $targetWidth) {
                    if ($width <= $targetWidth) {
                        continue;
                    }

                    $variant = $this->resize($image, $width, $height, $targetWidth);
                    $variantPath = $this->variantPath($absolutePath, $targetWidth);
                    $this->writeImage($variant, $variantPath);
                    $this->writeWebpSibling($variant, $variantPath);
                    imagedestroy($variant);
                    $createdWidths[] = $targetWidth;
                }
            }

            imagedestroy($image);

            $publicUrl = $this->publicUrlFromAbsolute($absolutePath);
            if ($publicUrl) {
                $this->rememberManifestEntry($publicUrl, $createdWidths, $width, $height);
            }

            return true;
        } catch (Throwable $e) {
            Log::warning('Image optimization failed', [
                'path' => $absolutePath,
                'message' => $e->getMessage(),
            ]);

            return false;
        }
    }

    /**
     * Delete derivative files for a stored relative path.
     */
    public function deleteDerivatives(string $relativePath): void
    {
        $relativePath = ltrim(str_replace('\\', '/', $relativePath), '/');
        $disk = Storage::disk('public');
        $absolute = $disk->path($relativePath);

        $candidates = [$this->webpPath($absolute)];
        foreach (self::WIDTHS as $width) {
            $variant = $this->variantPath($absolute, $width);
            $candidates[] = $variant;
            $candidates[] = $this->webpPath($variant);
        }

        foreach ($candidates as $candidate) {
            if (is_file($candidate)) {
                @unlink($candidate);
            }
        }
    }

    public function isSupportedImage(string $path): bool
    {
        $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));

        return in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'], true);
    }

    /**
     * Batch optimization should start from originals only (not WebP siblings).
     */
    public function isBatchSourceImage(string $path): bool
    {
        $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));

        return in_array($ext, ['jpg', 'jpeg', 'png', 'gif'], true)
            && ! $this->isDerivativePath($path);
    }

    public function isDerivativePath(string $path): bool
    {
        $basename = pathinfo($path, PATHINFO_FILENAME);

        if (preg_match('/-\d+w$/i', $basename)) {
            return true;
        }

        return false;
    }

    private function loadImage(string $path)
    {
        $info = @getimagesize($path);
        if ($info === false) {
            return null;
        }

        return match ($info[2]) {
            IMAGETYPE_JPEG => @imagecreatefromjpeg($path),
            IMAGETYPE_PNG => $this->loadPng($path),
            IMAGETYPE_WEBP => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($path) : null,
            IMAGETYPE_GIF => @imagecreatefromgif($path),
            default => null,
        };
    }

    private function loadPng(string $path)
    {
        $image = @imagecreatefrompng($path);
        if (! $image) {
            return null;
        }

        imagealphablending($image, false);
        imagesavealpha($image, true);

        return $image;
    }

    /**
     * @return array{image: \GdImage, width: int, height: int}|\GdImage
     */
    private function capLongEdge($image, int $width, int $height, int $maxEdge)
    {
        $long = max($width, $height);
        if ($long <= $maxEdge) {
            return $image;
        }

        $scale = $maxEdge / $long;
        $newW = max(1, (int) round($width * $scale));
        $newH = max(1, (int) round($height * $scale));
        $resized = $this->resize($image, $width, $height, $newW, $newH);

        return [
            'image' => $resized,
            'width' => $newW,
            'height' => $newH,
        ];
    }

    private function resize($image, int $srcW, int $srcH, int $targetW, ?int $targetH = null)
    {
        if ($targetH === null) {
            $targetH = max(1, (int) round($srcH * ($targetW / $srcW)));
        }

        $dest = imagecreatetruecolor($targetW, $targetH);
        imagealphablending($dest, false);
        imagesavealpha($dest, true);
        $transparent = imagecolorallocatealpha($dest, 0, 0, 0, 127);
        imagefilledrectangle($dest, 0, 0, $targetW, $targetH, $transparent);
        imagecopyresampled($dest, $image, 0, 0, 0, 0, $targetW, $targetH, $srcW, $srcH);

        return $dest;
    }

    private function writeImage($image, string $path): void
    {
        $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
        $dir = dirname($path);
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        match ($ext) {
            'png' => imagepng($image, $path, self::PNG_COMPRESSION),
            'webp' => imagewebp($image, $path, self::WEBP_QUALITY),
            'gif' => imagegif($image, $path),
            default => imagejpeg($image, $path, self::JPEG_QUALITY),
        };
    }

    private function writeWebpSibling($image, string $absolutePath): void
    {
        if (! function_exists('imagewebp')) {
            return;
        }

        $webp = $this->webpPath($absolutePath);
        if (strtolower(pathinfo($absolutePath, PATHINFO_EXTENSION)) === 'webp') {
            return;
        }

        // GD cannot encode palette-based images as WebP.
        if (function_exists('imagepalettetotruecolor') && ! imageistruecolor($image)) {
            $converted = imagecreatetruecolor(imagesx($image), imagesy($image));
            imagealphablending($converted, false);
            imagesavealpha($converted, true);
            $transparent = imagecolorallocatealpha($converted, 0, 0, 0, 127);
            imagefilledrectangle($converted, 0, 0, imagesx($converted), imagesy($converted), $transparent);
            imagecopy($converted, $image, 0, 0, 0, 0, imagesx($image), imagesy($image));
            imagewebp($converted, $webp, self::WEBP_QUALITY);
            imagedestroy($converted);

            return;
        }

        imagewebp($image, $webp, self::WEBP_QUALITY);
    }

    private function webpPath(string $absolutePath): string
    {
        $dir = dirname($absolutePath);
        $name = pathinfo($absolutePath, PATHINFO_FILENAME);

        return $dir.DIRECTORY_SEPARATOR.$name.'.webp';
    }

    private function variantPath(string $absolutePath, int $width): string
    {
        $dir = dirname($absolutePath);
        $name = pathinfo($absolutePath, PATHINFO_FILENAME);
        $ext = pathinfo($absolutePath, PATHINFO_EXTENSION);

        return $dir.DIRECTORY_SEPARATOR.$name.'-'.$width.'w.'.$ext;
    }

    /**
     * Prefer an existing `{name}-{maxWidth}w.webp` for UI chrome (logo).
     * Never invents or creates files during a page render — missing derivatives
     * must be produced by `php artisan images:optimize` (or upload hooks).
     */
    public function existingCompactOrOriginal(string $publicUrl, int $maxWidth = 480): string
    {
        $publicUrl = trim($publicUrl);
        if ($publicUrl === '') {
            return $publicUrl;
        }

        // If a compact path was stored/returned already but the file is gone, recover.
        if (preg_match('/-\d+w\.(jpe?g|png|webp)(?:\?.*)?$/i', $publicUrl)) {
            $compactAbs = $this->absoluteFromPublicUrl($publicUrl);
            if ($compactAbs && is_file($compactAbs)) {
                return $publicUrl;
            }

            return $this->recoverOriginalFromDerivative($publicUrl) ?? $publicUrl;
        }

        $absolute = $this->absoluteFromPublicUrl($publicUrl);
        if ($absolute && is_file($absolute)) {
            $target = dirname($absolute).DIRECTORY_SEPARATOR.pathinfo($absolute, PATHINFO_FILENAME).'-'.$maxWidth.'w.webp';
            if (is_file($target)) {
                return $this->publicUrlFromAbsolute($target) ?? $publicUrl;
            }
        }

        return $publicUrl;
    }

    /**
     * Return a compact WebP URL for UI chrome (logo, etc.) without changing the DB.
     * Creates `{name}-{maxWidth}w.webp` beside the original when missing.
     */
    public function compactWebpUrl(string $publicUrl, int $maxWidth = 480): string
    {
        $publicUrl = trim($publicUrl);
        if ($publicUrl === '') {
            return $publicUrl;
        }

        $existing = $this->existingCompactOrOriginal($publicUrl, $maxWidth);
        if ($existing !== $publicUrl || preg_match('/-\d+w\.webp(?:\?.*)?$/i', $existing)) {
            return $existing;
        }

        $absolute = $this->absoluteFromPublicUrl($publicUrl);
        if (! $absolute || ! is_file($absolute) || ! $this->isSupportedImage($absolute)) {
            $webp = $this->webpSiblingPublicUrl($publicUrl);

            return $webp ?? $publicUrl;
        }

        $dir = dirname($absolute);
        $name = pathinfo($absolute, PATHINFO_FILENAME);
        $target = $dir.DIRECTORY_SEPARATOR.$name.'-'.$maxWidth.'w.webp';

        if (! is_file($target) && function_exists('imagewebp')) {
            try {
                $image = $this->loadImage($absolute);
                if ($image) {
                    $srcW = imagesx($image);
                    $srcH = imagesy($image);
                    if ($srcW > $maxWidth) {
                        $resized = $this->resize($image, $srcW, $srcH, $maxWidth);
                        imagedestroy($image);
                        $image = $resized;
                    }
                    @imagewebp($image, $target, self::WEBP_QUALITY);
                    imagedestroy($image);
                }
            } catch (Throwable) {
                // Fall through to original / sibling URL if on-demand write fails.
            }
        }

        if (is_file($target)) {
            $url = $this->publicUrlFromAbsolute($target);
            if ($url) {
                $this->rememberManifestEntry($publicUrl, array_values(array_unique(array_merge(
                    $this->discoverExistingVariants($publicUrl)['widths'],
                    [$maxWidth]
                ))));

                return $url;
            }
        }

        $webp = $this->webpSiblingPublicUrl($publicUrl);

        return $webp ?? $publicUrl;
    }

    public function webpSiblingPublicUrl(string $publicUrl): ?string
    {
        if (! preg_match('/\.(jpe?g|png)$/i', $publicUrl)) {
            return null;
        }

        $webpUrl = (string) preg_replace('/\.(jpe?g|png)$/i', '.webp', $publicUrl);
        $absolute = $this->absoluteFromPublicUrl($webpUrl);

        return ($absolute && is_file($absolute)) ? $webpUrl : null;
    }

    /**
     * Prefer an existing smaller WebP variant for LCP preload (hero).
     *
     * Never returns a URL unless the file exists on THIS host. Missing
     * `-800w.webp` derivatives fall back to the original JPEG/PNG so staging
     * without optimized assets still renders. Production keeps WebP when present.
     */
    public function preferredPreloadUrl(string $publicUrl, int $preferredWidth = 1200): string
    {
        $publicUrl = trim($publicUrl);
        if ($publicUrl === '') {
            return $publicUrl;
        }

        // Already a sized derivative — keep only when the file exists; otherwise recover.
        if (preg_match('/-\d+w\.(jpe?g|png|webp)(?:\?.*)?$/i', $publicUrl)) {
            $absolute = $this->absoluteFromPublicUrl($publicUrl);
            if ($absolute && is_file($absolute)) {
                return $publicUrl;
            }

            return $this->recoverOriginalFromDerivative($publicUrl) ?? $publicUrl;
        }

        $absolute = $this->absoluteFromPublicUrl($publicUrl);
        if (! $absolute || ! is_file($absolute)) {
            return $this->webpSiblingPublicUrl($publicUrl) ?? $publicUrl;
        }

        // Prefer existing sized WebP at the requested width.
        $webpCandidate = $this->webpPath($this->variantPath($absolute, $preferredWidth));
        if (is_file($webpCandidate)) {
            return $this->publicUrlFromAbsolute($webpCandidate) ?? $publicUrl;
        }

        // Prefer next-smaller existing WebP variant over a huge full-size sibling.
        foreach (array_reverse(self::WIDTHS) as $width) {
            if ($width > $preferredWidth) {
                continue;
            }
            $alt = $this->webpPath($this->variantPath($absolute, $width));
            if (is_file($alt)) {
                return $this->publicUrlFromAbsolute($alt) ?? $publicUrl;
            }
        }

        // Full-size WebP sibling if present (still smaller than many originals).
        $sibling = $this->webpSiblingPublicUrl($publicUrl);
        if ($sibling) {
            return $sibling;
        }

        // Last resort: create the compact WebP when GD is available, but only
        // return it after confirming the file was written to disk.
        $created = $this->compactWebpUrl($publicUrl, $preferredWidth);
        if ($created !== $publicUrl) {
            $createdAbs = $this->absoluteFromPublicUrl($created);
            if ($createdAbs && is_file($createdAbs)) {
                return $created;
            }
        }

        return $publicUrl;
    }

    /**
     * Map a missing `-800w.webp` (etc.) back to the original upload when present.
     */
    public function recoverOriginalFromDerivative(string $publicUrl): ?string
    {
        $publicUrl = trim($publicUrl);
        if ($publicUrl === '' || ! preg_match('/-\d+w\.(jpe?g|png|webp)(?:\?.*)?$/i', $publicUrl)) {
            return null;
        }

        foreach (['.jpg', '.jpeg', '.png', '.webp'] as $ext) {
            $candidate = (string) preg_replace('/-\d+w\.(jpe?g|png|webp)(?:\?.*)?$/i', $ext, $publicUrl);
            $absolute = $this->absoluteFromPublicUrl($candidate);
            if ($absolute && is_file($absolute)) {
                return $candidate;
            }
        }

        return null;
    }

    /**
     * Map an absolute filesystem path under public/ (or storage link) to a public URL path.
     */
    public function publicUrlFromAbsolute(string $absolutePath): ?string
    {
        $absolutePath = str_replace('\\', '/', $absolutePath);
        $publicRoot = str_replace('\\', '/', public_path());
        $storageRoot = str_replace('\\', '/', storage_path('app/public'));

        if (str_starts_with($absolutePath, $publicRoot.'/')) {
            return substr($absolutePath, strlen($publicRoot));
        }

        if (str_starts_with($absolutePath, $storageRoot.'/')) {
            return '/storage/'.ltrim(substr($absolutePath, strlen($storageRoot.'/')), '/');
        }

        return null;
    }

    /**
     * Discover existing width variants on disk for a public URL (no invented paths).
     *
     * @return array{widths: list<int>, width: ?int, height: ?int}
     */
    public function discoverExistingVariants(string $publicUrl): array
    {
        $absolute = $this->absoluteFromPublicUrl($publicUrl);
        $widths = [];
        $width = null;
        $height = null;

        if ($absolute && is_file($absolute)) {
            $info = @getimagesize($absolute);
            if (is_array($info)) {
                $width = (int) $info[0];
                $height = (int) $info[1];
            }

            foreach (self::WIDTHS as $targetWidth) {
                if (is_file($this->variantPath($absolute, $targetWidth))) {
                    $widths[] = $targetWidth;
                }
            }
        }

        return [
            'widths' => $widths,
            'width' => $width,
            'height' => $height,
        ];
    }

    public function absoluteFromPublicUrl(string $publicUrl): ?string
    {
        $path = parse_url($publicUrl, PHP_URL_PATH);
        if (! is_string($path) || $path === '') {
            return null;
        }

        $path = rawurldecode($path);

        if (str_starts_with($path, '/storage/')) {
            $relative = substr($path, strlen('/storage/'));

            return storage_path('app/public/'.str_replace('/', DIRECTORY_SEPARATOR, $relative));
        }

        $publicFile = public_path(ltrim(str_replace('/', DIRECTORY_SEPARATOR, $path), DIRECTORY_SEPARATOR));
        if (is_file($publicFile)) {
            return $publicFile;
        }

        return null;
    }

    public function rememberManifestEntry(string $publicUrl, array $widths, ?int $width = null, ?int $height = null): void
    {
        try {
            $path = parse_url($publicUrl, PHP_URL_PATH);
            if (! is_string($path) || $path === '') {
                return;
            }

            $manifest = $this->readManifest();
            $entry = [
                'widths' => array_values(array_unique(array_map('intval', $widths))),
            ];
            if ($width) {
                $entry['width'] = $width;
            }
            if ($height) {
                $entry['height'] = $height;
            }
            $manifest[$path] = $entry;
            $this->writeManifest($manifest);
        } catch (Throwable) {
            // Never break page renders if public/ is not writable on staging.
        }
    }

    /**
     * Rebuild the public manifest from what currently exists on disk for known keys + freshly optimized files.
     */
    public function rebuildManifestFromDisk(array $publicUrls = []): int
    {
        $manifest = $this->readManifest();
        $urls = array_unique(array_merge(array_keys($manifest), $publicUrls));
        $count = 0;

        foreach ($urls as $url) {
            $meta = $this->discoverExistingVariants((string) $url);
            $path = parse_url((string) $url, PHP_URL_PATH);
            if (! is_string($path) || $path === '') {
                continue;
            }
            if ($meta['widths'] === [] && ! $meta['width']) {
                unset($manifest[$path]);
                continue;
            }
            $manifest[$path] = array_filter([
                'widths' => $meta['widths'],
                'width' => $meta['width'],
                'height' => $meta['height'],
            ], static fn ($v) => $v !== null && $v !== []);
            $count++;
        }

        $this->writeManifest($manifest);

        return $count;
    }

    public function manifestPublicPath(): string
    {
        return public_path(self::MANIFEST_RELATIVE);
    }

    private function readManifest(): array
    {
        $file = $this->manifestPublicPath();
        if (! is_file($file)) {
            return [];
        }

        $decoded = json_decode((string) file_get_contents($file), true);

        return is_array($decoded) ? $decoded : [];
    }

    private function writeManifest(array $manifest): void
    {
        ksort($manifest);
        $file = $this->manifestPublicPath();
        $dir = dirname($file);
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        file_put_contents(
            $file,
            json_encode($manifest, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)."\n"
        );
    }
}
