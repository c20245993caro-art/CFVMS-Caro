<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreVehicleRequest;
use App\Http\Requests\UpdateVehicleRequest;
use App\Models\Vehicle;
use App\Services\FleetMaintenanceService; // FIXED: Changed from DomainService
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\JsonResponse;

class VehicleController extends Controller
{
    // FIXED: Injected FleetMaintenanceService which contains the vehicle methods
    public function __construct(private FleetMaintenanceService $service) {}

    public function create(Request $request): Response|JsonResponse
    {
        // Render the Inertia React component for the browser
        if (! $request->expectsJson()) {
            return Inertia::render('vehicles/create', [
                'fields' => ['vehicle_vin', 'vehicle_model', 'license_plate'],
            ]);
        }

        // Return JSON for API requests
        return response()->json([
            'fields' => ['vehicle_vin', 'vehicle_model', 'license_plate'],
        ]);
    }

    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'status']);
        
        // 1. Optimized: Select only necessary columns for the table
        $vehicles = Vehicle::query()
            ->select(['id', 'vin', 'model', 'license_plate', 'status', 'created_at'])
            ->when($filters['search'] ?? null, function ($query, string $search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('vin', 'like', "%{$search}%")
                        ->orWhere('model', 'like', "%{$search}%")
                        ->orWhere('license_plate', 'like', "%{$search}%");
                });
            })
            ->when($filters['status'] ?? null, fn ($query, string $status) => $query->where('status', $status))
            ->orderByDesc('created_at')
            ->paginate(10)
            ->withQueryString();

        // 2. Major Optimization: Get all stats in ONE query instead of three
        $stats = Vehicle::query()
            ->selectRaw('
                count(*) as total,
                sum(case when status = ? then 1 else 0 end) as available,
                sum(case when status = ? then 1 else 0 end) as in_service
            ', ['Available', 'In Service'])
            ->first();

        return Inertia::render('vehicles/index', [
            'vehicles' => $vehicles,
            'filters' => [
                'search' => $filters['search'] ?? '',
                'status' => $filters['status'] ?? '',
            ],
            'stats' => [
                'total' => (int) $stats->total,
                'available' => (int) $stats->available,
                'in_service' => (int) $stats->in_service,
            ],
        ]);
    }

    public function store(StoreVehicleRequest $request): JsonResponse|RedirectResponse
    {
        $vehicle = $this->service->createVehicle($request->validated());

        if ($request->expectsJson()) {
            return response()->json([
                'id' => $vehicle->id,
                'vehicle_vin' => $vehicle->vin,
                'vehicle_model' => $vehicle->model,
                'license_plate' => $vehicle->license_plate,
            ], 201);
        }

        return to_route('vehicles.index')->with('success', 'Vehicle created successfully.');
    }

    public function update(UpdateVehicleRequest $request, Vehicle $vehicle): JsonResponse|RedirectResponse
    {
        // Use the service to handle the update
        $updatedVehicle = $this->service->updateVehicle($vehicle, $request->validated());

        if ($request->expectsJson()) {
            return response()->json($updatedVehicle);
        }

        return to_route('vehicles.index')->with('success', 'Vehicle updated successfully.');
    }

    public function destroy(Request $request, Vehicle $vehicle): JsonResponse|RedirectResponse
    {
        // Use the service to handle deletion
        $this->service->deleteVehicle($vehicle);

        if ($request->expectsJson()) {
            return response()->json(null, 204);
        }

        return to_route('vehicles.index')->with('success', 'Vehicle deleted successfully.');
    }
}