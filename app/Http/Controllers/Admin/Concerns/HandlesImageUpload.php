<?php

namespace App\Http\Controllers\Admin\Concerns;

use App\Services\ImageOptimizationService;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

trait HandlesImageUpload
{
    protected function mergeImagePath(Request $request, array $data, string $field = 'image_path', string $disk = 'public', string $directory = 'site', string $fileInput = 'image'): array
    {
        if ($request->hasFile($fileInput)) {
            $data[$field] = $this->storeOptimizedImage($request->file($fileInput), $directory);
        }

        return $data;
    }

    protected function storeOptimizedImage(UploadedFile $file, string $directory): string
    {
        return app(ImageOptimizationService::class)->storePublicImage($file, $directory);
    }

    protected function deleteStoredImage(?string $path): void
    {
        if (! $path || ! str_starts_with($path, '/storage/')) {
            return;
        }

        $relative = str_replace('/storage/', '', $path);
        app(ImageOptimizationService::class)->deleteDerivatives($relative);
        Storage::disk('public')->delete($relative);
    }
}
