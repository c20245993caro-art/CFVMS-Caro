<?php

use App\Http\Controllers\MaintenanceLogController;
use App\Http\Controllers\VehicleController;
use Illuminate\Support\Facades\Route;

Route::get('vehicles/create', [VehicleController::class, 'create']);
Route::get('maintenance-logs/create', [MaintenanceLogController::class, 'create']);

Route::apiResource('vehicles', VehicleController::class)->names('api.vehicles');
Route::apiResource('maintenance-logs', MaintenanceLogController::class)->names('api.maintenance-logs');
