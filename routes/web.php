<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\ContactFormController;
use App\Http\Controllers\EstimateFormController;
use App\Http\Controllers\WarrantyFormController;
use App\Http\Controllers\GalleryController;
use App\Http\Controllers\GalleryDetailController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\RemnantsController;
use App\Http\Controllers\ProcessController;
use App\Http\Controllers\MaterialDetailController;
use App\Http\Controllers\ProductDetailController;
use App\Http\Controllers\ProductsController;
use App\Http\Controllers\ServiceShowController;
use App\Http\Controllers\ServicesController;
use App\Http\Controllers\SitemapController;
use App\Support\ServiceUrl;
use Illuminate\Support\Facades\Route;

Route::get('/sitemap.xml', SitemapController::class)->name('sitemap');

Route::get('/', HomeController::class)->name('home');
Route::get('/work', GalleryController::class)->name('gallery');
Route::get('/work/{slug}', GalleryDetailController::class)->name('gallery.show');
Route::redirect('/gallery', '/work', 301);
Route::redirect('/gallery/{slug}', '/work/{slug}', 301);
Route::get('/materials/{material:slug}', MaterialDetailController::class)->name('materials.show');
Route::get('/products', ProductsController::class)->name('products');
Route::get('/remnants', RemnantsController::class)->name('remnants');
Route::get('/products/{product:slug}', ProductDetailController::class)->name('products.show');
Route::get('/process', ProcessController::class)->name('process');
Route::get('/services', ServicesController::class)->name('services');
Route::get('/services/{slug}', function (string $slug) {
    return redirect(ServiceUrl::path($slug), 301);
})->where('slug', '[A-Za-z0-9\-]+')->name('services.show.legacy');
Route::get('/contact', ContactController::class)->name('contact');
Route::post('/contact', [ContactFormController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('contact.submit');
Route::post('/estimate-request', [EstimateFormController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('estimate.submit');
Route::post('/warranty-request', [WarrantyFormController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('warranty.submit');

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'admin'])
    ->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [\App\Http\Controllers\ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [\App\Http\Controllers\ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [\App\Http\Controllers\ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::get('/download-storage', function () {
    $file = storage_path('storage.zip');

    return response()->download($file);
});
require __DIR__.'/auth.php';

// Root-level service pages — registered last so fixed app routes always win.
Route::get('/{slug}', ServiceShowController::class)
    ->where('slug', ServiceUrl::routeConstraint())
    ->name('services.show');
