<?php

namespace App\Services;

use App\Models\Vehicle;
use App\Models\MaintenanceLog;
use App\Models\PartUsed;
use Illuminate\Support\Facades\DB;

class DomainService
{
    // 1. Create Vehicle with Sanitization & Forced Uppercase
    public function createVehicle(array $data): Vehicle
    {
        return Vehicle::create([
            'vin' => strtoupper(trim(strip_tags($data['vin']))),
            'model' => trim(strip_tags($data['model'])),
            'license_plate' => strtoupper(trim(strip_tags($data['license_plate']))),
            'status' => 'Available'
        ]);
    }

    // 2. Create Maintenance Log (Transactional)
    public function createMaintenanceLog(array $data): MaintenanceLog
    {
        return DB::transaction(function () use ($data) {
            $vehicle = Vehicle::findOrFail($data['vehicle_id']);
            
            // Compute total service cost
            $totalCost = $data['parts_cost'] + $data['labor_cost'];

            // Update vehicle status during active maintenance
            $vehicle->update(['status' => 'In Service']);

            // Create Log
            $log = MaintenanceLog::create([
                'vehicle_id' => $vehicle->id,
                'mechanic_id' => $data['mechanic_id'],
                'service_type_id' => $data['service_type_id'],
                'service_date' => $data['service_date'],
                'labor_cost' => $data['labor_cost'],
                'parts_cost' => $data['parts_cost'],
                'total_service_cost' => $totalCost,
            ]);

            // Handle Parts
            if (!empty($data['parts'])) {
                foreach ($data['parts'] as $part) {
                    PartUsed::create([
                        'maintenance_log_id' => $log->id,
                        'part_name' => trim(strip_tags($part['part_name']))
                    ]);
                }
            }

            return $log;
        });
    }

    // 3. Update Maintenance Log & Free Vehicle upon completion
    public function updateMaintenanceLog(MaintenanceLog $log, array $data): MaintenanceLog
    {
        return DB::transaction(function () use ($log, $data) {
            $partsCost = $data['parts_cost'] ?? $log->parts_cost;
            $laborCost = $data['labor_cost'] ?? $log->labor_cost;

            $log->update([
                'service_date' => $data['service_date'] ?? $log->service_date,
                'labor_cost' => $laborCost,
                'parts_cost' => $partsCost,
                'total_service_cost' => $partsCost + $laborCost,
            ]);

            // Update vehicle status to "Available" upon completion
            if (isset($data['is_completed']) && $data['is_completed'] == true) {
                $log->vehicle->update(['status' => 'Available']);
            }

            return $log;
        });
    }
}