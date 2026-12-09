<?php

namespace App\Console\Commands;

use App\Services\ImageOptimizationService;
use Illuminate\Console\Command;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use SplFileInfo;

class OptimizeImagesCommand extends Command
{
    protected $signature = 'images:optimize
        {--dry-run : List files that would be optimized without writing}
        {--no-cap : Do not cap very large originals to max long edge}
        {--path= : Optional subdirectory under storage/app/public or public/images}';

    protected $description = 'Strip metadata, generate WebP siblings + width variants, and write /image-variants.json manifest';

    public function handle(ImageOptimizationService $optimizer): int
    {
        $roots = $this->resolveRoots();
        $files = [];
        $cap = ! $this->option('no-cap');

        foreach ($roots as $root) {
            if (! is_dir($root)) {
                $this->warn("Skip missing directory: {$root}");
                continue;
            }

            $iterator = new RecursiveIteratorIterator(
                new RecursiveDirectoryIterator($root, RecursiveDirectoryIterator::SKIP_DOTS)
            );

            /** @var SplFileInfo $file */
            foreach ($iterator as $file) {
                if (! $file->isFile()) {
                    continue;
                }

                $path = $file->getPathname();
                if (! $optimizer->isBatchSourceImage($path)) {
                    continue;
                }

                $files[] = $path;
            }
        }

        $this->info('Found '.count($files).' source image(s). Cap long edge: '.($cap ? 'yes' : 'no'));

        if ($this->option('dry-run')) {
            foreach ($files as $file) {
                $this->line($file);
            }

            return self::SUCCESS;
        }

        $ok = 0;
        $fail = 0;
        $publicUrls = [];
        $bar = $this->output->createProgressBar(count($files));
        $bar->start();

        foreach ($files as $file) {
            if ($optimizer->optimizeAbsolutePath($file, createVariants: true, capLongEdge: $cap)) {
                $ok++;
                $url = $optimizer->publicUrlFromAbsolute($file);
                if ($url) {
                    $publicUrls[] = $url;
                }
            } else {
                $fail++;
            }
            $bar->advance();
        }

        $bar->finish();
        $this->newLine(2);

        $manifestCount = $optimizer->rebuildManifestFromDisk($publicUrls);
        $this->info("Optimized: {$ok}");
        $this->info("Manifest entries refreshed: {$manifestCount} → /image-variants.json");
        if ($fail > 0) {
            $this->warn("Skipped/failed: {$fail}");
        }

        return self::SUCCESS;
    }

    /**
     * @return list<string>
     */
    private function resolveRoots(): array
    {
        $custom = $this->option('path');
        if (is_string($custom) && $custom !== '') {
            $custom = str_replace(['/', '\\'], DIRECTORY_SEPARATOR, $custom);
            $custom = ltrim($custom, DIRECTORY_SEPARATOR);
            $candidates = [
                storage_path('app/public'.DIRECTORY_SEPARATOR.$custom),
                public_path('images'.DIRECTORY_SEPARATOR.$custom),
                public_path($custom),
                base_path($custom),
            ];

            return array_values(array_filter($candidates, 'is_dir'));
        }

        $roots = [
            storage_path('app/public'),
            public_path('images'),
        ];

        foreach (['portfolio', 'portfolio/instagram'] as $extra) {
            $path = public_path($extra);
            if (is_dir($path)) {
                $roots[] = $path;
            }
        }

        return array_values(array_filter($roots, 'is_dir'));
    }
}
