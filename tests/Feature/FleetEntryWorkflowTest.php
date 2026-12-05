<?php

namespace Tests\Feature;

use App\Models\MaintenanceLog;
use App\Models\Mechanic;
use App\Models\ServiceType;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FleetEntryWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_add_mechanic_service_type_log_and_part(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get('/mechanics/create')->assertOk();
        $this->post('/mechanics', [
            'name' => 'Morgan Lee',
            'phone' => '+1 (555) 010-2200',
        ])->assertRedirect('/mechanics');
        $mechanic = Mechanic::firstOrFail();
        $this->assertSame('+15550102200', $mechanic->phone);

        $this->get('/service-types/create')->assertOk();
        $this->post('/service-types', [
            'description' => 'Scheduled service',
        ])->assertRedirect('/service-types');
        $serviceType = ServiceType::firstOrFail();

        $vehicle = Vehicle::create([
            'vin' => '1HGCM82633A004352',
            'model' => 'Honda Accord',
            'license_plate' => 'ABC-123',
        ]);

        $this->get('/maintenance-logs/create')->assertOk();
        $this->post('/maintenance-logs', [
            'vehicle_id' => $vehicle->id,
            'mechanic_id' => $mechanic->id,
            'service_type_id' => $serviceType->id,
            'service_date' => '2026-12-01',
            'parts_cost' => '25.50',
            'labor_cost' => '60',
        ])->assertRedirect('/maintenance-logs');
        $maintenanceLog = MaintenanceLog::firstOrFail();
        $this->assertSame('85.50', $maintenanceLog->total_service_cost);
        $this->assertSame('In Service', $vehicle->fresh()->status);

        $this->get('/parts-used/create')->assertOk();
        $this->post('/parts-used', [
            'maintenance_log_id' => $maintenanceLog->id,
            'part_name' => 'Oil filter',
            'quantity' => 1,
            'cost' => '25.50',
        ])->assertRedirect('/parts-used');

        $this->assertDatabaseHas('parts_used', [
            'maintenance_log_id' => $maintenanceLog->id,
            'part_name' => 'Oil filter',
            'quantity' => 1,
            'cost' => '25.50',
        ]);
        $this->assertSame('25.50', $maintenanceLog->fresh()->parts_cost);
        $this->assertSame('85.50', $maintenanceLog->fresh()->total_service_cost);
    }

    public function test_duplicate_service_type_is_rejected(): void
    {
        $this->actingAs(User::factory()->create());
        ServiceType::create(['description' => 'Scheduled service']);

        $this->from('/service-types/create')
            ->post('/service-types', ['description' => 'Scheduled service'])
            ->assertSessionHasErrors('description');

        $this->assertSame(1, ServiceType::count());
    }
}
