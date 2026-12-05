<?php

namespace Database\Seeders;

use App\Models\MaintenanceLog;
use App\Models\Mechanic;
use App\Models\PartUsed;
use App\Models\ServiceType;
use App\Models\Vehicle;
use Illuminate\Database\Seeder;

class FleetDemoSeeder extends Seeder
{
    public function run(): void
    {
        $vehicle = Vehicle::firstOrCreate(
            ['vin' => 'SAMPLECFVMS000001'],
            [
                'model' => 'Demo Fleet Van',
                'license_plate' => 'CFVMS-DEMO-01',
                'status' => 'Available',
            ],
        );

        $mechanic = Mechanic::firstOrCreate(
            ['name' => 'Demo Mechanic'],
            ['phone' => '+12025550101'],
        );

        $serviceType = ServiceType::firstOrCreate([
            'description' => 'Demo Preventive Maintenance',
        ]);

        $maintenanceLog = MaintenanceLog::firstOrCreate(
            [
                'vehicle_id' => $vehicle->id,
                'mechanic_id' => $mechanic->id,
                'service_type_id' => $serviceType->id,
            ],
            [
                'service_date' => '2026-01-15',
                'parts_cost' => 55,
                'labor_cost' => 75,
                'total_service_cost' => 130,
                'status' => 'completed',
            ],
        );

        foreach ([
            ['part_name' => 'Demo oil filter', 'quantity' => 1, 'cost' => 15],
            ['part_name' => 'Demo engine oil', 'quantity' => 5, 'cost' => 40],
        ] as $part) {
            PartUsed::firstOrCreate(
                [
                    'maintenance_log_id' => $maintenanceLog->id,
                    'part_name' => $part['part_name'],
                ],
                [
                    'quantity' => $part['quantity'],
                    'cost' => $part['cost'],
                ],
            );
        }
    }
}
