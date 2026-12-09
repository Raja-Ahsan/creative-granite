<?php

namespace App\Console\Commands;

use App\Services\InstagramFeedService;
use App\Services\SiteContentService;
use Illuminate\Console\Command;

class RefreshInstagramFeed extends Command
{
    protected $signature = 'instagram:refresh
        {--limit=12 : Number of posts to fetch}
        {--download : Save media to storage/app/public/instagram/api and convert to WebP}';

    protected $description = 'Refresh the cached Instagram feed for the homepage (optionally download + WebP)';

    public function handle(InstagramFeedService $feed): int
    {
        if (! $feed->isConfigured()) {
            $this->warn('INSTAGRAM_ACCESS_TOKEN is not set. Add it to your .env file.');
            $this->line('Until configured, the homepage uses the local fallback / CMS images.');

            return self::FAILURE;
        }

        $limit = max(1, (int) $this->option('limit'));
        $download = (bool) $this->option('download');
        $posts = $feed->refresh($limit, $download);
        SiteContentService::clearCache();

        $this->info('Instagram feed refreshed: '.count($posts).' post(s) cached'
            .($download ? ' (downloaded + WebP optimized).' : '.'));

        foreach ($posts as $post) {
            $this->line('- '.$post['src']);
        }

        return self::SUCCESS;
    }
}
