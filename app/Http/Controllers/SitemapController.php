<?php

namespace App\Http\Controllers;

use App\Models\GalleryAlbum;
use App\Models\Material;
use App\Models\Product;
use App\Models\Service;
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
        $add('/services', null, 'weekly', '0.9');
        $add('/work', null, 'weekly', '0.8');
        $add('/products', null, 'weekly', '0.8');
        $add('/process', null, 'monthly', '0.7');
        $add('/remnants', null, 'weekly', '0.7');
        $add('/contact', null, 'monthly', '0.6');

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

        if (Schema::hasTable('services')) {
            $guideSlugs = Schema::hasTable('service_guides')
                ? ServiceGuide::query()->where('is_active', true)->pluck('slug')->all()
                : [];

            Service::query()
                ->when(
                    Schema::hasColumn('services', 'is_active'),
                    fn ($q) => $q->where('is_active', true)
                )
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(['slug', 'updated_at'])
                ->each(function (Service $service) use ($add, $guideSlugs) {
                    if (in_array($service->slug, $guideSlugs, true)) {
                        return;
                    }
                    $add(
                        ServiceUrl::path($service->slug),
                        optional($service->updated_at)?->toDateString(),
                        'weekly',
                        '0.7'
                    );
                });
        }

        if (Schema::hasTable('materials')) {
            Material::query()
                ->when(
                    Schema::hasColumn('materials', 'is_active'),
                    fn ($q) => $q->where('is_active', true)
                )
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(['slug', 'updated_at'])
                ->each(function (Material $material) use ($add) {
                    $add(
                        '/materials/'.$material->slug,
                        optional($material->updated_at)?->toDateString(),
                        'weekly',
                        '0.8'
                    );
                });
        }

        if (Schema::hasTable('products')) {
            Product::query()
                ->active()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(['slug', 'updated_at'])
                ->each(function (Product $product) use ($add) {
                    $add(
                        '/products/'.$product->slug,
                        optional($product->updated_at)?->toDateString(),
                        'weekly',
                        '0.7'
                    );
                });
        }

        if (Schema::hasTable('gallery_albums')) {
            GalleryAlbum::query()
                ->active()
                ->ordered()
                ->get(['slug', 'updated_at'])
                ->each(function (GalleryAlbum $album) use ($add) {
                    $add(
                        '/work/'.$album->slug,
                        optional($album->updated_at)?->toDateString(),
                        'weekly',
                        '0.7'
                    );
                });
        }

        $xml = view('sitemap', ['urls' => $urls])->render();

        return response($xml, 200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
        ]);
    }
}
