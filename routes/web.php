<?php

use App\Http\Controllers\HeadOfSecController;
use App\Http\Controllers\SecurityController;
use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use App\Http\Middleware\EnsureUserIsSuperAdmin;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

// Route::get('/', function () {
//     return Inertia::render('security/dashboard/page');
// })->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, "dashboard"])->name('dashboard');

    Route::get('/security-dashboard', [HeadOfSecController::class, "dashboard"])->name('sec.dashboard');
    Route::get('/security-home', [SecurityController::class, 'home'])->name('securitypersonel.home');
    Route::get('/security-personnel', [HeadOfSecController::class, 'securityPersonnelMgt'])->name('securitypersonel.index');
    Route::post('/security-personnel', [HeadOfSecController::class, 'registerSecurityPersonnel'])->name('securitypersonel.store');
    Route::put('/security-personnel/{id}', [HeadOfSecController::class, 'updateDetails'])->name('securitypersonel.update');
    Route::put('/security-personnel/{id}/toggle-status', [HeadOfSecController::class, 'toggleStatus'])->name('securitypersonel.toggle-status');

    Route::get('/check-guest', [SecurityController::class, "scan"])->name('check.scan');
    Route::get('/check-guest/details', [SecurityController::class, "scan"])->name('check.details.get');
    Route::post('/check-guest/details', [SecurityController::class, "fetchDetails"])->name('check.details');
    Route::post('/check-guest/out/{id}', [SecurityController::class, "checkOut"])->name('check.out');
    Route::post('/check-guest/in/{id}', [SecurityController::class, "checkIn"])->name('check.in');


    Route::get('/register-guest', [SecurityController::class, "walkinReg"])->name('walk.in');

    Route::post('/register-walkin-guest', [SecurityController::class, "registerWalkIn"])->name('walk.reg');
});

Route::get('logs/guests', [\Rap2hpoutre\LaravelLogViewer\LogViewerController::class, 'index'])->middleware(EnsureUserIsSuperAdmin::class);

require __DIR__ . '/settings.php';
