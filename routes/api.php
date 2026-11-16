<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\MaintenanceLogController;
use App\Http\Controllers\VehicleController;
use Illuminate\Support\Facades\Route;

// ── Dashboard API ─────────────────────────────────────────────────────────────
Route::prefix('dashboard')->group(function () {
    Route::get('kpis',         [DashboardController::class, 'kpis']);
    Route::get('fleet-status', [DashboardController::class, 'fleetStatus']);
    Route::get('weekly-logs',  [DashboardController::class, 'weeklyLogs']);
    Route::get('in-service',   [DashboardController::class, 'inService']);
    Route::get('top-services', [DashboardController::class, 'topServices']);
    Route::get('activity',     [DashboardController::class, 'activity']);
    Route::get('costs',        [DashboardController::class, 'costs']);
});

// Complete a maintenance log from the dashboard
Route::post('maintenance/{maintenanceLog}/complete', [DashboardController::class, 'complete']);

// Vehicles & Maintenance Logs
Route::get('vehicles/create',         [VehicleController::class, 'create']);
Route::get('maintenance-logs/create', [MaintenanceLogController::class, 'create']);

Route::apiResource('vehicles',          VehicleController::class);
Route::apiResource('maintenance-logs',  MaintenanceLogController::class);
