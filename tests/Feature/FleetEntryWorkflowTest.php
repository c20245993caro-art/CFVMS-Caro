<?php

namespace Tests\Feature;

use App\Models\MaintenanceLog;
use App\Models\Mechanic;
use App\Models\ServiceType;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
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
            'price' => '50.00',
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
        $this->assertSame('135.50', $maintenanceLog->total_service_cost);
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
        $this->assertSame('135.50', $maintenanceLog->fresh()->total_service_cost);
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

    public function test_mechanic_name_rejects_numbers(): void
    {
        $this->actingAs(User::factory()->create());

        $this->from('/mechanics/create')
            ->post('/mechanics', [
                'name' => 'Morgan2 Lee',
                'phone' => '+1 (555) 010-2200',
            ])
            ->assertSessionHasErrors('name')
            ->assertRedirect('/mechanics/create');

        $this->assertSame(0, Mechanic::count());
    }

    public function test_mechanic_phone_rejects_more_than_eleven_digits(): void
    {
        $this->actingAs(User::factory()->create());

        $this->from('/mechanics/create')
            ->post('/mechanics', [
                'name' => 'Morgan Lee',
                'phone' => '+1 (555) 010-22001',
            ])
            ->assertSessionHasErrors('phone')
            ->assertRedirect('/mechanics/create');

        $this->assertSame(0, Mechanic::count());
    }

    public function test_service_type_price_can_be_created_and_edited(): void
    {
        $this->actingAs(User::factory()->create());

        $this->from('/service-types/create')
            ->post('/service-types', [
                'description' => ' <b>Brake service</b> ',
                'price' => '125.50',
            ])
            ->assertRedirect('/service-types')
            ->assertSessionHasNoErrors();

        $serviceType = ServiceType::firstOrFail();
        $this->assertSame('Brake service', $serviceType->description);
        $this->assertSame('125.50', $serviceType->price);

        $this->get("/service-types/{$serviceType->id}/edit")->assertOk();
        $this->put("/service-types/{$serviceType->id}", [
            'description' => 'Brake service',
            'price' => '200.00',
        ])->assertRedirect('/service-types')
            ->assertSessionHasNoErrors();

        $this->assertSame('200.00', $serviceType->fresh()->price);
    }

    public function test_service_type_price_must_be_a_valid_nonnegative_currency_amount(): void
    {
        $this->actingAs(User::factory()->create());

        $this->from('/service-types/create')
            ->post('/service-types', [
                'description' => 'Brake service',
                'price' => '1000000.00',
            ])
            ->assertSessionHasErrors('price')
            ->assertRedirect('/service-types/create');

        $this->assertSame(0, ServiceType::count());
    }

    public function test_part_name_is_sanitized_and_six_digit_values_are_accepted(): void
    {
        $this->actingAs(User::factory()->create());
        $maintenanceLog = $this->createMaintenanceLog();

        $this->post('/parts-used', [
            'maintenance_log_id' => $maintenanceLog->id,
            'part_name' => '  <b>Oil filter</b>  ',
            'quantity' => '999999',
            'cost' => '999999.99',
        ])->assertRedirect('/parts-used')
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('parts_used', [
            'maintenance_log_id' => $maintenanceLog->id,
            'part_name' => 'Oil filter',
            'quantity' => 999999,
            'cost' => '999999.99',
        ]);
    }

    public function test_part_quantity_and_cost_reject_values_over_their_limits(): void
    {
        $this->actingAs(User::factory()->create());
        $maintenanceLog = $this->createMaintenanceLog();

        $this->from('/parts-used/create')
            ->post('/parts-used', [
                'maintenance_log_id' => $maintenanceLog->id,
                'part_name' => 'Oil filter',
                'quantity' => '1000000',
                'cost' => '1000000',
            ])
            ->assertSessionHasErrors(['quantity', 'cost'])
            ->assertRedirect('/parts-used/create');

        $this->from('/parts-used/create')
            ->post('/parts-used', [
                'maintenance_log_id' => $maintenanceLog->id,
                'part_name' => 'Oil filter',
                'quantity' => '1',
                'cost' => '12.345',
            ])
            ->assertSessionHasErrors('cost')
            ->assertRedirect('/parts-used/create');

        $this->assertDatabaseCount('parts_used', 0);
    }

    public function test_maintenance_log_labor_cost_is_limited_to_six_digits_and_two_decimals(): void
    {
        $this->actingAs(User::factory()->create());
        $maintenanceLog = $this->createMaintenanceLog();
        $attributes = [
            'vehicle_id' => $maintenanceLog->vehicle_id,
            'mechanic_id' => $maintenanceLog->mechanic_id,
            'service_type_id' => $maintenanceLog->service_type_id,
            'service_date' => '2026-12-10',
            'status' => 'in_progress',
        ];

        $this->from('/maintenance-logs/create')
            ->post('/maintenance-logs', $attributes + ['labor_cost' => '1000000'])
            ->assertSessionHasErrors('labor_cost')
            ->assertRedirect('/maintenance-logs/create');

        $this->post('/maintenance-logs', $attributes + ['labor_cost' => '999999.99'])
            ->assertRedirect('/maintenance-logs');

        $this->assertDatabaseHas('maintenance_logs', [
            'vehicle_id' => $maintenanceLog->vehicle_id,
            'labor_cost' => '999999.99',
        ]);
    }

    public function test_maintenance_log_calculates_cost_from_service_type_labor_and_parts(): void
    {
        $this->actingAs(User::factory()->create());
        $maintenanceLog = $this->createMaintenanceLog();
        $maintenanceLog->serviceType->update(['price' => '1000.00']);

        $this->post('/maintenance-logs', [
            'vehicle_id' => $maintenanceLog->vehicle_id,
            'mechanic_id' => $maintenanceLog->mechanic_id,
            'service_type_id' => $maintenanceLog->service_type_id,
            'service_date' => '2026-12-10',
            'labor_cost' => '1000.00',
            'status' => 'in_progress',
            'parts' => [
                ['part_name' => ' <b>Oil filter</b> ', 'quantity' => '2', 'cost' => '500.00'],
            ],
        ])->assertRedirect('/maintenance-logs')
            ->assertSessionHasNoErrors();

        $createdLog = MaintenanceLog::latest('id')->firstOrFail();

        $this->assertSame('500.00', $createdLog->parts_cost);
        $this->assertSame('1000.00', $createdLog->service_type_cost);
        $this->assertSame('1000.00', $createdLog->labor_cost);
        $this->assertSame('2500.00', $createdLog->total_service_cost);
        $this->assertDatabaseHas('parts_used', [
            'maintenance_log_id' => $createdLog->id,
            'part_name' => 'Oil filter',
            'quantity' => 2,
            'cost' => '500.00',
        ]);

        $this->get('/maintenance-logs')
            ->assertInertia(fn (Assert $page) => $page
                ->component('MaintenanceLogs/Index')
                ->where('maintenanceLogs.data', fn ($logs) => collect($logs)->contains(
                    fn ($log) => $log['service_type_cost'] === '1000.00'
                        && $log['labor_cost'] === '1000.00'
                        && $log['parts_cost'] === '500.00'
                        && $log['total_service_cost'] === '2500.00'
                )));
    }

    public function test_maintenance_log_rejects_invalid_part_costs(): void
    {
        $this->actingAs(User::factory()->create());
        $maintenanceLog = $this->createMaintenanceLog();

        $this->from('/maintenance-logs/create')
            ->post('/maintenance-logs', [
                'vehicle_id' => $maintenanceLog->vehicle_id,
                'mechanic_id' => $maintenanceLog->mechanic_id,
                'service_type_id' => $maintenanceLog->service_type_id,
                'service_date' => '2026-12-10',
                'labor_cost' => '100',
                'parts' => [
                    ['part_name' => 'Oil filter', 'quantity' => '1', 'cost' => '12.345'],
                ],
            ])
            ->assertSessionHasErrors('parts.0.cost')
            ->assertRedirect('/maintenance-logs/create');

        $this->assertSame(1, MaintenanceLog::count());
    }

    private function createMaintenanceLog(): MaintenanceLog
    {
        $vehicle = Vehicle::create([
            'vin' => '1HGCM82633A004352',
            'model' => 'Honda Accord',
            'license_plate' => 'ABC-123',
        ]);
        $mechanic = Mechanic::create(['name' => 'Morgan Lee', 'phone' => '+1 (555) 010-2200']);
        $serviceType = ServiceType::create(['description' => 'Scheduled service']);

        return MaintenanceLog::create([
            'vehicle_id' => $vehicle->id,
            'mechanic_id' => $mechanic->id,
            'service_type_id' => $serviceType->id,
            'service_date' => '2026-12-01',
        ]);
    }
}
