<?php

namespace App\Http\Controllers;

use App\Models\Vehicle;
use App\Http\Requests\StoreVehicleRequest;
use App\Http\Requests\UpdateVehicleRequest;
use App\Services\DomainService;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class VehicleController extends Controller
{
    protected DomainService $service;

    public function __construct(DomainService $service)
    {
        $this->service = $service;
    }

    public function index(): Response
    {
        $vehicles = Vehicle::withCount([
            'maintenanceLogs',
            'maintenanceLogs as open_logs_count' => fn ($q) => $q->where('status', 'in_progress'),
        ])
            ->latest()
            ->get();

        return Inertia::render('vehicles/index', [
            'vehicles' => $vehicles,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('vehicles/create');
    }

    public function store(StoreVehicleRequest $request): RedirectResponse
    {
        $data = $request->validated();

        // Normalise field names: StoreVehicleRequest uses vehicle_vin / vehicle_model
        $this->service->createVehicle([
            'vin'           => $data['vehicle_vin'] ?? $data['vin'] ?? '',
            'model'         => $data['vehicle_model'] ?? $data['model'] ?? '',
            'license_plate' => $data['license_plate'],
        ]);

        return redirect()->route('vehicles.index')
            ->with('success', 'Vehicle created successfully.');
    }

    public function edit(Vehicle $vehicle): Response
    {
        return Inertia::render('vehicles/edit', [
            'vehicle' => $vehicle,
        ]);
    }

    public function update(UpdateVehicleRequest $request, Vehicle $vehicle): RedirectResponse
    {
        $data = $request->validated();

        $vehicle->update([
            'vin'           => strtoupper(trim($data['vin'])),
            'model'         => trim($data['model']),
            'license_plate' => strtoupper(trim($data['license_plate'])),
        ]);

        return redirect()->route('vehicles.index')
            ->with('success', 'Vehicle updated successfully.');
    }

    public function destroy(Vehicle $vehicle): RedirectResponse
    {
        $vehicle->delete();

        return redirect()->route('vehicles.index')
            ->with('success', 'Vehicle deleted.');
    }
}
