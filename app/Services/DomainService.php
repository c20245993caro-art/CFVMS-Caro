<?php

namespace App\Services;

use App\Models\MaintenanceLog;
use App\Models\PartUsed;
use App\Models\Vehicle;
use Illuminate\Support\Facades\DB;

class DomainService
{
    // -------------------------------------------------------------------------
    // Vehicle
    // -------------------------------------------------------------------------

    public function createVehicle(array $data): Vehicle
    {
        return Vehicle::create([
            'vin'           => strtoupper(trim(strip_tags($data['vin']))),
            'model'         => trim(strip_tags($data['model'])),
            'license_plate' => strtoupper(trim(strip_tags($data['license_plate']))),
            'status'        => 'Available',
        ]);
    }

    public function updateVehicle(Vehicle $vehicle, array $data): Vehicle
    {
        $vehicle->update([
            'vin'           => strtoupper(trim(strip_tags($data['vin']))),
            'model'         => trim(strip_tags($data['model'])),
            'license_plate' => strtoupper(trim(strip_tags($data['license_plate']))),
        ]);

        return $vehicle->refresh();
    }

    // -------------------------------------------------------------------------
    // Maintenance Log
    // -------------------------------------------------------------------------

    public function createMaintenanceLog(array $data): MaintenanceLog
    {
        return DB::transaction(function () use ($data): MaintenanceLog {
            $partsCost = round((float) ($data['parts_cost'] ?? 0), 2);
            $laborCost = round((float) ($data['labor_cost'] ?? 0), 2);

            $vehicle = Vehicle::findOrFail($data['vehicle_id']);
            $vehicle->update(['status' => 'In Service']);

            $log = MaintenanceLog::create([
                'vehicle_id'         => $data['vehicle_id'],
                'mechanic_id'        => $data['mechanic_id'],
                'service_type_id'    => $data['service_type_id'],
                'service_date'       => $data['service_date'],
                'labor_cost'         => $laborCost,
                'parts_cost'         => $partsCost,
                'total_service_cost' => $partsCost + $laborCost,
                'status'             => 'in_progress',
            ]);

            if (!empty($data['parts']) && is_array($data['parts'])) {
                foreach ($data['parts'] as $part) {
                    PartUsed::create([
                        'maintenance_log_id' => $log->id,
                        'part_name'          => trim(strip_tags($part['part_name'] ?? '')),
                    ]);
                }
            }

            return $log->load(['vehicle', 'mechanic', 'serviceType', 'partsUsed']);
        });
    }

    public function updateMaintenanceLog(MaintenanceLog $log, array $data): MaintenanceLog
    {
        return DB::transaction(function () use ($log, $data): MaintenanceLog {
            $partsCost = round((float) ($data['parts_cost'] ?? $log->parts_cost), 2);
            $laborCost = round((float) ($data['labor_cost'] ?? $log->labor_cost), 2);

            $isCompleted = isset($data['is_completed']) && (bool) $data['is_completed'];

            $log->update([
                'service_date'       => $data['service_date'] ?? $log->service_date,
                'labor_cost'         => $laborCost,
                'parts_cost'         => $partsCost,
                'total_service_cost' => $partsCost + $laborCost,
                'status'             => $isCompleted ? 'completed' : $log->status,
            ]);

            if ($isCompleted) {
                $log->vehicle->update(['status' => 'Available']);
            }

            return $log->refresh()->load(['vehicle', 'mechanic', 'serviceType', 'partsUsed']);
        });
    }
}
