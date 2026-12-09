<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

class ImageOptimizationService
{
    public const WIDTHS = [800, 1200, 1600, 2000];

    public const WEBP_QUALITY = 85;

    public const JPEG_QUALITY = 85;

    public const PNG_COMPRESSION = 6;

    public const MAX_LONG_EDGE = 2400;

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

            if ($capLongEdge) {
                $capped = $this->capLongEdge($image, $width, $height, self::MAX_LONG_EDGE);
                if ($capped !== $image) {
                    imagedestroy($image);
                    $image = $capped['image'];
                    $width = $capped['width'];
                    $height = $capped['height'];
                    $this->writeImage($image, $absolutePath);
                }
            }

            $this->writeWebpSibling($image, $absolutePath);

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
                }
            }

            imagedestroy($image);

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
}
