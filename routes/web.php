<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\VehicleController;
use App\Http\Controllers\MaintenanceLogController;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::resource('vehicles', VehicleController::class);
    Route::resource('maintenance-logs', MaintenanceLogController::class);
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
