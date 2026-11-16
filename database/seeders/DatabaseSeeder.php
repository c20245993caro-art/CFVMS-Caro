<?php

namespace Database\Seeders;

use App\Models\MaintenanceLog;
use App\Models\Mechanic;
use App\Models\PartUsed;
use App\Models\ServiceType;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Default user
        User::factory()->create([
            'name'  => 'Fleet Admin',
            'email' => 'admin@cfvms.test',
        ]);

        // Service types
        $oil    = ServiceType::create(['description' => 'Oil Change']);
        $brakes = ServiceType::create(['description' => 'Brake Inspection']);
        $tires  = ServiceType::create(['description' => 'Tire Rotation']);

        // Mechanics
        $m1 = Mechanic::create(['name' => 'James Rivera',   'phone' => '555-0101']);
        $m2 = Mechanic::create(['name' => 'Sandra Okonkwo', 'phone' => '555-0202']);

        // Vehicles
        $v1 = Vehicle::create(['vin' => '1HGCM82633A004352', 'model' => 'Honda Accord 2003',  'license_plate' => 'ABC1234', 'status' => 'Available']);
        $v2 = Vehicle::create(['vin' => '2T1BURHE0JC027500', 'model' => 'Toyota Corolla 2018','license_plate' => 'XYZ9876', 'status' => 'In Service']);
        $v3 = Vehicle::create(['vin' => '3VWFE21C04M000001', 'model' => 'VW Jetta 2004',       'license_plate' => 'DEF5678', 'status' => 'Available']);

        // Open log for v2
        $log1 = MaintenanceLog::create([
            'vehicle_id'         => $v2->id,
            'mechanic_id'        => $m1->id,
            'service_type_id'    => $brakes->id,
            'service_date'       => now()->toDateString(),
            'parts_cost'         => 85.00,
            'labor_cost'         => 120.00,
            'total_service_cost' => 205.00,
            'status'             => 'in_progress',
        ]);

        PartUsed::create(['maintenance_log_id' => $log1->id, 'part_name' => 'Brake Pads (Front)']);
        PartUsed::create(['maintenance_log_id' => $log1->id, 'part_name' => 'Brake Fluid']);

        // Completed log for v1
        $log2 = MaintenanceLog::create([
            'vehicle_id'         => $v1->id,
            'mechanic_id'        => $m2->id,
            'service_type_id'    => $oil->id,
            'service_date'       => now()->subDays(10)->toDateString(),
            'parts_cost'         => 30.00,
            'labor_cost'         => 45.00,
            'total_service_cost' => 75.00,
            'status'             => 'completed',
        ]);

        PartUsed::create(['maintenance_log_id' => $log2->id, 'part_name' => 'Engine Oil (5W-30)']);
        PartUsed::create(['maintenance_log_id' => $log2->id, 'part_name' => 'Oil Filter']);
    }
}
