<?php

namespace Tests\Feature;

use App\Models\MaintenanceLog;
use App\Models\Mechanic;
use App\Models\PartUsed;
use App\Models\ServiceType;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ModelSanitizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_models_sanitize_values_when_assigned_directly(): void
    {
        $vehicle = Vehicle::create([
            'vin' => ' <b>1hgcm82633a004352</b> ',
            'model' => ' <i>Accord</i> ',
            'license_plate' => ' <b>abc-123</b> ',
        ]);
        $mechanic = Mechanic::create([
            'name' => ' <i>Jordan</i> ',
            'phone' => ' +1 (555) 010-2200 ',
        ]);
        $serviceType = ServiceType::create(['description' => 'Scheduled service']);
        $log = MaintenanceLog::create([
            'vehicle_id' => $vehicle->id,
            'mechanic_id' => $mechanic->id,
            'service_type_id' => $serviceType->id,
            'service_date' => '2026-10-25',
            'parts_cost' => ' 12.345 ',
            'labor_cost' => ' 20.005 ',
        ]);
        $part = PartUsed::create([
            'maintenance_log_id' => $log->id,
            'part_name' => ' <b>Oil filter</b> ',
        ]);

        $this->assertSame('1HGCM82633A004352', $vehicle->vin);
        $this->assertSame('Accord', $vehicle->model);
        $this->assertSame('ABC-123', $vehicle->license_plate);
        $this->assertSame('Jordan', $mechanic->name);
        $this->assertSame('+15550102200', $mechanic->phone);
        $this->assertEquals(12.35, $log->parts_cost);
        $this->assertEquals(20.01, $log->labor_cost);
        $this->assertSame('Oil filter', $part->part_name);
    }
}
