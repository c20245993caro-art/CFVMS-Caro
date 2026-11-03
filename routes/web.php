<?php

use App\Http\Controllers\MaintenanceLogController;
use App\Http\Controllers\VehicleController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::resource('vehicles', VehicleController::class)->except(['create', 'show', 'edit']);
    Route::resource('maintenance-logs', MaintenanceLogController::class);

});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
