<?php

namespace App\Services;

use App\Models\MaintenanceLog;
use App\Models\Mechanic;
use App\Models\ServiceType;
use App\Models\Vehicle;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class FleetMaintenanceService
{
    public function createVehicle(array $attributes): Vehicle
    {
        return DB::transaction(fn () => Vehicle::create($attributes));
    }

    public function updateVehicle(Vehicle $vehicle, array $attributes): Vehicle
    {
        return DB::transaction(function () use ($vehicle, $attributes): Vehicle {
            $vehicle->update($attributes);

            return $vehicle->refresh();
        });
    }

    public function deleteVehicle(Vehicle $vehicle): void
    {
        DB::transaction(fn () => $vehicle->delete());
    }

    public function createMechanic(array $attributes): Mechanic
    {
        return DB::transaction(fn () => Mechanic::create($attributes));
    }

    public function updateMechanic(Mechanic $mechanic, array $attributes): Mechanic
    {
        return DB::transaction(function () use ($mechanic, $attributes): Mechanic {
            $mechanic->update($attributes);

            return $mechanic->refresh();
        });
    }

    public function createMaintenanceLog(array $attributes): MaintenanceLog
    {
        return DB::transaction(function () use ($attributes): MaintenanceLog {
            $hasDetailedParts = array_key_exists('parts', $attributes) && is_array($attributes['parts']);
            $rawParts = $hasDetailedParts ? $attributes['parts'] : ($attributes['parts_used'] ?? []);
            $parts = [];

            if (is_array($rawParts)) {
                $parts = $hasDetailedParts
                    ? array_map(fn (array $part): array => [
                        'part_name' => trim(strip_tags($part['part_name'])),
                        'quantity' => (int) $part['quantity'],
                        'cost' => MaintenanceLog::normalizeCost($part['cost']),
                    ], $rawParts)
                    : array_map(
                        fn (string $part): array => ['part_name' => trim(strip_tags($part))],
                        $rawParts
                    );
            }

            unset($attributes['parts'], $attributes['parts_used']);

            $attributes['status'] = $attributes['status'] ?? 'in_progress';
            $serviceType = ServiceType::findOrFail($attributes['service_type_id']);
            $attributes['service_type_cost'] = MaintenanceLog::normalizeCost($serviceType->price);
            $attributes['parts_cost'] = $hasDetailedParts
                ? MaintenanceLog::normalizeCost(array_sum(array_column($parts, 'cost')))
                : MaintenanceLog::normalizeCost($attributes['parts_cost'] ?? 0);
            $attributes['labor_cost'] = MaintenanceLog::normalizeCost($attributes['labor_cost'] ?? 0);
            $attributes['total_service_cost'] = MaintenanceLog::normalizeCost(
                (float) $attributes['service_type_cost']
                    + (float) $attributes['parts_cost']
                    + (float) $attributes['labor_cost']
            );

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

            // 2. Sanitize parts_used for updates
            $parts = null;
            if ($replaceParts) {
                $rawParts = $attributes['parts_used'] ?? [];
                $parts = is_array($rawParts)
                    ? array_map(fn (string $part): array => ['part_name' => trim($part)], $rawParts)
                    : [];
            }

            unset($attributes['parts_used']);

            $values = array_merge($log->only([
                'vehicle_id',
                'mechanic_id',
                'service_type_id',
                'service_type_cost',
                'service_date',
                'parts_cost',
                'labor_cost',
                'status',
            ]), $attributes);

            if (
                array_key_exists('service_type_id', $attributes)
                && (int) $attributes['service_type_id'] !== (int) $log->service_type_id
            ) {
                $serviceType = ServiceType::findOrFail($values['service_type_id']);
                $values['service_type_cost'] = MaintenanceLog::normalizeCost($serviceType->price);
            }

            // 3. Ensure costs are never null and normalized
            $values['parts_cost'] = MaintenanceLog::normalizeCost($values['parts_cost'] ?? 0);
            $values['service_type_cost'] = MaintenanceLog::normalizeCost($values['service_type_cost'] ?? 0);
            $values['labor_cost'] = MaintenanceLog::normalizeCost($values['labor_cost'] ?? 0);
            $values['total_service_cost'] = MaintenanceLog::normalizeCost(
                (float) $values['service_type_cost']
                    + (float) $values['parts_cost']
                    + (float) $values['labor_cost']
            );

            $log->update($values);

            if ($replaceParts) {
                $log->partsUsed()->delete();
                $log->partsUsed()->createMany($parts);
            }

            // 4. Safely refresh statuses (Prevent null errors if vehicle was deleted)
            $log->unsetRelation('vehicle');
            $currentVehicle = $log->vehicle;

            if ($previousVehicle instanceof Vehicle && $previousVehicleId !== $currentVehicle?->id) {
                $this->refreshVehicleStatus($previousVehicle);
            }

            if ($currentVehicle instanceof Vehicle) {
                $this->refreshVehicleStatus($currentVehicle);
            }

            return $log->refresh()->load(['vehicle', 'mechanic', 'serviceType', 'partsUsed']);
        });
    }

    public function deleteMaintenanceLog(MaintenanceLog $log): void
    {
        DB::transaction(function () use ($log): void {
            $vehicle = $log->vehicle;
            $log->delete();

            // 5. Prevent null error if vehicle is already gone
            if ($vehicle instanceof Vehicle) {
                $this->refreshVehicleStatus($vehicle);
            }
        });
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
