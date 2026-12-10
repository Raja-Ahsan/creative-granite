<?php

namespace App\Http\Controllers;

use App\Models\ServiceGuide;
use App\Support\ServiceUrl;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Schema;

class SitemapController extends Controller
{
    public function __invoke(): Response
    {
        $base = rtrim((string) config('app.url'), '/');
        $urls = [];

        $add = function (string $path, ?string $lastmod = null, string $changefreq = 'weekly', string $priority = '0.7') use (&$urls, $base) {
            $urls[] = [
                'loc' => $base.($path === '/' ? '/' : $path),
                'lastmod' => $lastmod,
                'changefreq' => $changefreq,
                'priority' => $priority,
            ];
        };

        $add('/', now()->toDateString(), 'daily', '1.0');

        if (Schema::hasTable('service_guides')) {
            ServiceGuide::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(['slug', 'updated_at'])
                ->each(function (ServiceGuide $guide) use ($add) {
                    $add(
                        ServiceUrl::path($guide->slug),
                        optional($guide->updated_at)?->toDateString(),
                        'weekly',
                        '0.8'
                    );
                });
        }

        $add('/contact', null, 'monthly', '0.6');

        $xml = view('sitemap', ['urls' => $urls])->render();

        return response($xml, 200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
        ]);
    }
}
