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

    public function test_vehicle_api_uppercases_identifiers_and_rejects_case_insensitive_duplicates(): void
    {
        $this->getJson('/api/vehicles/create')
            ->assertOk()
            ->assertJsonPath('fields.0', 'vehicle_vin');

        $payload = [
            'vehicle_vin' => '1hgcm82633a004352',
            'vehicle_model' => 'Accord',
            'license_plate' => 'abc-123',
        ];

        $this->postJson('/api/vehicles', $payload)
            ->assertCreated()
            ->assertJsonPath('vehicle_vin', '1HGCM82633A004352')
            ->assertJsonPath('license_plate', 'ABC-123');

        $this->postJson('/api/vehicles', array_merge($payload, [
            'vehicle_vin' => strtoupper($payload['vehicle_vin']),
            'license_plate' => strtoupper($payload['license_plate']),
        ]))->assertUnprocessable();
    }

    public function test_maintenance_costs_and_vehicle_status_follow_active_logs(): void
    {
        $vehicle = Vehicle::create([
            'vehicle_vin' => '1HGCM82633A004352',
            'vehicle_model' => 'Accord',
            'license_plate' => 'ABC-123',
        ]);
        $mechanic = Mechanic::create(['name' => 'Morgan Lee', 'phone' => '+15550102200']);
        $serviceType = ServiceType::create(['description' => 'Scheduled service']);
        $service = app(FleetMaintenanceService::class);

        $this->getJson('/api/maintenance-logs/create')
            ->assertOk()
            ->assertJsonPath('vehicles.0.id', $vehicle->id)
            ->assertJsonPath('mechanics.0.id', $mechanic->id)
            ->assertJsonPath('service_types.0.id', $serviceType->id);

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

    public function test_authenticated_user_can_mark_a_maintenance_log_completed(): void
    {
        $this->actingAs(User::factory()->create());

        $vehicle = Vehicle::create([
            'vehicle_vin' => '1HGCM82633A004352',
            'vehicle_model' => 'Accord',
            'license_plate' => 'ABC-123',
        ]);
        $mechanic = Mechanic::create(['name' => 'Morgan Lee', 'phone' => '+15550102200']);
        $serviceType = ServiceType::create(['description' => 'Scheduled service']);
        $log = app(FleetMaintenanceService::class)->createMaintenanceLog([
            'vehicle_id' => $vehicle->id,
            'mechanic_id' => $mechanic->id,
            'service_type_id' => $serviceType->id,
            'service_date' => '2026-10-25',
            'labor_cost' => 20,
        ]);

        $this->assertSame('In Service', $vehicle->fresh()->status);

        $this->patch("/maintenance-logs/{$log->id}", ['status' => 'completed'])
            ->assertRedirect(route('maintenance-logs.index'));

        $this->assertDatabaseHas('maintenance_logs', [
            'id' => $log->id,
            'status' => 'completed',
        ]);
        $this->assertSame('Available', $vehicle->fresh()->status);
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
