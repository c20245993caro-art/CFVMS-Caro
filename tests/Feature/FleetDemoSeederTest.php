<?php

namespace Tests\Feature;

use App\Models\MaintenanceLog;
use App\Models\Mechanic;
use App\Models\PartUsed;
use App\Models\ServiceType;
use App\Models\User;
use App\Models\Vehicle;
use Database\Seeders\FleetDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FleetDemoSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_fleet_data_is_created_once_with_related_parts(): void
    {
        $this->seed(FleetDemoSeeder::class);
        $this->seed(FleetDemoSeeder::class);

        $this->assertSame(1, Vehicle::count());
        $this->assertSame(1, Mechanic::count());
        $this->assertSame(1, ServiceType::count());
        $this->assertSame(1, MaintenanceLog::count());
        $this->assertSame(2, PartUsed::count());
        $this->assertDatabaseHas('parts_used', [
            'part_name' => 'Demo engine oil',
            'quantity' => 5,
            'cost' => '40.00',
        ]);
    }

    public function test_fleet_pages_return_seeded_records(): void
    {
        $this->seed(FleetDemoSeeder::class);
        $this->actingAs(User::factory()->create());

        $this->get('/mechanics')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Mechanics/Index')
                ->where('mechanics.data.0.name', 'Demo Mechanic'));

        $this->get('/service-types')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('ServiceTypes/Index')
                ->where('serviceTypes.data.0.description', 'Demo Preventive Maintenance'));

        $this->get('/maintenance-logs')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('MaintenanceLogs/Index')
                ->where('maintenanceLogs.data.0.vehicle.model', 'Demo Fleet Van'));

        $this->get('/parts-used')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('PartsUsed/Index')
                ->has('partsUsed.data', 2));
    }
}
