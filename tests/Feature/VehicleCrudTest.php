<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VehicleCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_access_the_vehicle_directory(): void
    {
        $this->get('/vehicles')->assertRedirect('/login');
    }

    public function test_authenticated_users_can_view_the_vehicle_directory(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get('/vehicles')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('vehicles/index')
                ->where('stats.total', 0)
                ->where('vehicles.total', 0));
    }

    public function test_authenticated_users_can_create_update_and_delete_a_vehicle(): void
    {
        $this->actingAs(User::factory()->create());

        $this->post('/vehicles', [
            'vin' => '1hgcm82633a004352',
            'model' => 'Honda Accord',
            'license_plate' => 'abc-123',
        ])->assertRedirect('/vehicles');

        $vehicle = Vehicle::firstOrFail();
        $this->assertSame('1HGCM82633A004352', $vehicle->vin);
        $this->assertSame('ABC-123', $vehicle->license_plate);
        $this->assertSame('Available', $vehicle->status);

        $this->put("/vehicles/{$vehicle->id}", [
            'vin' => $vehicle->vin,
            'model' => 'Honda Accord Touring',
            'license_plate' => $vehicle->license_plate,
        ])->assertRedirect('/vehicles');

        $this->assertDatabaseHas('vehicles', [
            'id' => $vehicle->id,
            'model' => 'Honda Accord Touring',
        ]);

        $this->delete("/vehicles/{$vehicle->id}")->assertRedirect('/vehicles');
        $this->assertDatabaseMissing('vehicles', ['id' => $vehicle->id]);
    }

    public function test_vehicle_creation_validates_required_unique_identifiers(): void
    {
        $this->actingAs(User::factory()->create());

        $this->post('/vehicles', [
            'vin' => '1HGCM82633A004352',
            'model' => 'Honda Accord',
            'license_plate' => 'ABC-123',
        ])->assertRedirect('/vehicles');

        $this->from('/vehicles')->post('/vehicles', [
            'vin' => '1HGCM82633A004352',
            'model' => 'Another vehicle',
            'license_plate' => 'XYZ-789',
        ])->assertSessionHasErrors('vin');
    }
}
