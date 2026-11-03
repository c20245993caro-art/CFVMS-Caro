<?php

namespace App\Services;

use App\Models\MaintenanceLog;
use App\Models\Mechanic;
use App\Models\Vehicle;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class FleetMaintenanceService
{
    public function createVehicle(array $attributes): Vehicle
    {
        return DB::transaction(fn () => Vehicle::create($this->sanitizeVehicle($attributes)));
    }

    public function updateVehicle(Vehicle $vehicle, array $attributes): Vehicle
    {
        return DB::transaction(function () use ($vehicle, $attributes): Vehicle {
            $vehicle->update($this->sanitizeVehicle($attributes));

            return $vehicle->refresh();
        });
    }

    public function deleteVehicle(Vehicle $vehicle): void
    {
        DB::transaction(fn () => $vehicle->delete());
    }

    public function createMechanic(array $attributes): Mechanic
    {
        return DB::transaction(fn () => Mechanic::create($this->sanitizeMechanic($attributes)));
    }

    public function updateMechanic(Mechanic $mechanic, array $attributes): Mechanic
    {
        return DB::transaction(function () use ($mechanic, $attributes): Mechanic {
            $mechanic->update($this->sanitizeMechanic($attributes));

            return $mechanic->refresh();
        });
    }

    public function createMaintenanceLog(array $attributes): MaintenanceLog
    {
        return DB::transaction(function () use ($attributes): MaintenanceLog {
            $parts = $this->sanitizeParts($attributes['parts_used'] ?? []);
            $attributes = $this->sanitizeMaintenanceLog($attributes);
            unset($attributes['parts_used']);
            $attributes['status'] = $attributes['status'] ?? 'in_progress';
            $attributes['parts_cost'] = $attributes['parts_cost'] ?? 0;
            $attributes['total_service_cost'] = round((float) $attributes['parts_cost'] + (float) $attributes['labor_cost'], 2);

            $log = MaintenanceLog::create($attributes);
            $log->partsUsed()->createMany($parts);
            $this->refreshVehicleStatus($log->vehicle);

            return $log->load(['vehicle', 'mechanic', 'serviceType', 'partsUsed']);
        });
    }

    public function updateMaintenanceLog(MaintenanceLog $log, array $attributes): MaintenanceLog
    {
        return DB::transaction(function () use ($log, $attributes): MaintenanceLog {
            $previousVehicle = $log->vehicle;
            $previousVehicleId = $log->vehicle_id;
            $replaceParts = array_key_exists('parts_used', $attributes);
            $parts = $replaceParts ? $this->sanitizeParts($attributes['parts_used']) : null;
            $attributes = $this->sanitizeMaintenanceLog($attributes);
            unset($attributes['parts_used']);

            $values = array_merge($log->only([
                'vehicle_id',
                'mechanic_id',
                'service_type_id',
                'service_date',
                'parts_cost',
                'labor_cost',
                'status',
            ]), $attributes);
            $values['total_service_cost'] = round((float) $values['parts_cost'] + (float) $values['labor_cost'], 2);
            $log->update($values);

            if ($replaceParts) {
                $log->partsUsed()->delete();
                $log->partsUsed()->createMany($parts);
            }

            $log->unsetRelation('vehicle');
            $currentVehicle = $log->vehicle;

            if ($previousVehicleId !== $currentVehicle->id) {
                $this->refreshVehicleStatus($previousVehicle);
            }
            $this->refreshVehicleStatus($currentVehicle);

            return $log->refresh()->load(['vehicle', 'mechanic', 'serviceType', 'partsUsed']);
        });
    }

    public function deleteMaintenanceLog(MaintenanceLog $log): void
    {
        DB::transaction(function () use ($log): void {
            $vehicle = $log->vehicle;
            $log->delete();
            $this->refreshVehicleStatus($vehicle);
        });
    }

    private function sanitizeVehicle(array $attributes): array
    {
        foreach (['vehicle_vin', 'vehicle_model', 'license_plate'] as $field) {
            if (array_key_exists($field, $attributes)) {
                $attributes[$field] = trim(strip_tags($attributes[$field]));
            }
        }

        if (array_key_exists('vehicle_vin', $attributes)) {
            $attributes['vehicle_vin'] = Str::upper($attributes['vehicle_vin']);
        }

        if (array_key_exists('license_plate', $attributes)) {
            $attributes['license_plate'] = Str::upper($attributes['license_plate']);
        }

        return $attributes;
    }

    private function sanitizeMaintenanceLog(array $attributes): array
    {
        if (array_key_exists('parts_cost', $attributes)) {
            $attributes['parts_cost'] = round((float) $attributes['parts_cost'], 2);
        }

        if (array_key_exists('labor_cost', $attributes)) {
            $attributes['labor_cost'] = round((float) $attributes['labor_cost'], 2);
        }

        return $attributes;
    }

    private function sanitizeMechanic(array $attributes): array
    {
        foreach (['name', 'phone'] as $field) {
            if (array_key_exists($field, $attributes)) {
                $attributes[$field] = trim(strip_tags($attributes[$field]));
            }
        }

        if (array_key_exists('phone', $attributes)) {
            $phone = $attributes['phone'];
            $digits = preg_replace('/\D+/', '', $phone);
            $attributes['phone'] = str_starts_with($phone, '+') ? '+'.$digits : $digits;
        }

        return $attributes;
    }

    private function sanitizeParts(array $parts): array
    {
        return array_map(fn (string $part): array => [
            'part_name' => trim(strip_tags($part)),
        ], $parts);
    }

    private function refreshVehicleStatus(Vehicle $vehicle): void
    {
        $vehicle->update([
            'status' => $vehicle->maintenanceLogs()->where('status', 'in_progress')->exists()
                ? 'In Service'
                : 'Available',
        ]);
    }
}
