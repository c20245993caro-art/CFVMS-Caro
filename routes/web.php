<?php

use App\Http\Controllers\MaintenanceLogController;
use App\Http\Controllers\MechanicController;
use App\Http\Controllers\PartUsedController;
use App\Http\Controllers\ServiceTypeController;
use App\Http\Controllers\VehicleController;
use App\Models\MaintenanceLog;
use App\Models\Mechanic;
use App\Models\PartUsed;
use App\Models\ServiceType;
use App\Models\Vehicle;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        $maintenanceLogs = MaintenanceLog::with([
            'vehicle:id,vin,model,license_plate',
            'mechanic:id,name',
            'serviceType:id,description',
        ])
            ->latest('service_date')
            ->limit(5)
            ->get();

        return Inertia::render('dashboard', [
            'stats' => [
                'vehicles' => Vehicle::count(),
                'available' => Vehicle::where('status', 'Available')->count(),
                'in_service' => Vehicle::where('status', 'In Service')->count(),
                'mechanics' => Mechanic::count(),
                'service_types' => ServiceType::count(),
                'maintenance_logs' => MaintenanceLog::count(),
                'parts_used' => PartUsed::count(),
            ],
            'maintenanceLogs' => $maintenanceLogs,
        ]);
    })->name('dashboard');

    Route::resource('vehicles', VehicleController::class)
        ->except(['create', 'show', 'edit']);
    Route::resource('maintenance-logs', MaintenanceLogController::class)
        ->except(['show', 'edit']);

    Route::resource('mechanics', MechanicController::class)
        ->only(['index', 'create', 'store']);
    Route::resource('parts-used', PartUsedController::class)
        ->only(['index', 'create', 'store']);
    Route::resource('service-types', ServiceTypeController::class)
        ->only(['index', 'create', 'store', 'edit', 'update']);
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
