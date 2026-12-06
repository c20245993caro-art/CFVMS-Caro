<?php

namespace Tests\Feature;

use App\Models\MaintenanceLog;
use App\Models\Mechanic;
use App\Models\ServiceType;
use App\Models\User;
use App\Models\Vehicle;
use App\Services\FleetMaintenanceService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FleetMaintenanceTest extends TestCase
{
    use RefreshDatabase;

    public function test_vehicle_store_uppercases_identifiers_and_rejects_case_insensitive_duplicates(): void
    {
        $this->actingAs(User::factory()->create());

        $payload = [
            'vehicle_vin' => '1hgcm82633a004352',
            'vehicle_model' => 'Accord',
            'license_plate' => 'abc-123',
        ];

        $this->post('/vehicles', $payload)->assertRedirect(route('vehicles.index'));

        $this->assertDatabaseHas('vehicles', [
            'vin' => '1HGCM82633A004352',
            'license_plate' => 'ABC-123',
        ]);

        $this->post('/vehicles', array_merge($payload, [
            'vehicle_vin' => strtoupper($payload['vehicle_vin']),
            'license_plate' => strtoupper($payload['license_plate']),
        ]))->assertSessionHasErrors(['vehicle_vin', 'license_plate']);

        $this->assertSame(1, Vehicle::count());
    }

    public function test_maintenance_costs_and_vehicle_status_follow_active_logs(): void
    {
        $vehicle = Vehicle::create([
            'vin' => '1HGCM82633A004352',
            'model' => 'Accord',
            'license_plate' => 'ABC-123',
        ]);
        $mechanic = Mechanic::create(['name' => 'Morgan Lee', 'phone' => '+15550102200']);
        $serviceType = ServiceType::create(['description' => 'Scheduled service']);
        $service = app(FleetMaintenanceService::class);

        $firstLog = $service->createMaintenanceLog([
            'vehicle_id' => $vehicle->id,
            'mechanic_id' => $mechanic->id,
            'service_type_id' => $serviceType->id,
            'service_date' => '2026-10-25',
            'parts_cost' => '12.345',
            'labor_cost' => '20',
            'parts_used' => ['<b>Oil filter</b>'],
        ]);

        $this->assertSame('32.35', $firstLog->total_service_cost);
        $this->assertSame('Oil filter', $firstLog->partsUsed->first()->part_name);
        $this->assertSame('In Service', $vehicle->fresh()->status);

        $secondLog = $service->createMaintenanceLog([
            'vehicle_id' => $vehicle->id,
            'mechanic_id' => $mechanic->id,
            'service_type_id' => $serviceType->id,
            'service_date' => '2026-10-25',
            'labor_cost' => '10',
        ]);

        $service->updateMaintenanceLog($firstLog, ['status' => 'completed']);
        $this->assertSame('In Service', $vehicle->fresh()->status);

        $service->updateMaintenanceLog($secondLog, ['status' => 'completed']);
        $this->assertSame('Available', $vehicle->fresh()->status);

        $this->assertSame(2, MaintenanceLog::count());
    }

    public function test_mechanic_phone_is_normalized_by_the_service(): void
    {
        $mechanic = app(FleetMaintenanceService::class)->createMechanic([
            'name' => ' <i>Jordan</i> ',
            'phone' => ' +1 (555) 010-2200 ',
        ]);

        $this->assertSame('Jordan', $mechanic->name);
        $this->assertSame('+15550102200', $mechanic->phone);
    }
}
