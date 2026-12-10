<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMaintenanceLogRequest;
use App\Http\Requests\UpdateMaintenanceLogRequest;
use App\Models\MaintenanceLog;
use App\Models\Mechanic;
use App\Models\ServiceType;
use App\Models\Vehicle;
use App\Services\FleetMaintenanceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MaintenanceLogController extends Controller
{
    public function __construct(private FleetMaintenanceService $service) {}

    public function index(): Response
    {
        // Optimized: Paginate results, select only necessary columns for relations
        $logs = MaintenanceLog::with([
            'vehicle:id,vin,model,license_plate',
            'mechanic:id,name',
            'serviceType:id,description',
            'partsUsed:id,maintenance_log_id,part_name,quantity,cost',
        ])
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('MaintenanceLogs/Index', [
            'maintenanceLogs' => $logs,
        ]);
    }

    public function create(Request $request): Response|JsonResponse
    {
        $fields = [
            'vehicles' => Vehicle::orderBy('id')->get(['id', 'vin', 'model', 'license_plate', 'status']),
            'mechanics' => Mechanic::orderBy('id')->get(['id', 'name', 'phone']),
            'service_types' => ServiceType::orderBy('id')->get(['id', 'description', 'price']),
        ];

        if ($request->expectsJson()) {
            return response()->json($fields);
        }

        return Inertia::render('MaintenanceLogs/Create', $fields);
    }

    public function store(StoreMaintenanceLogRequest $request): JsonResponse|RedirectResponse
    {
        $attributes = $request->validated();

        $log = $this->service->createMaintenanceLog($attributes);

        // If it's an API request (e.g., from an external app)
        if ($request->expectsJson()) {
            return response()->json($log, 201);
        }

        // Standard Inertia redirect
        return to_route('maintenance-logs.index')
            ->with('success', 'Maintenance log created successfully.');
    }

    public function update(
        UpdateMaintenanceLogRequest $request,
        MaintenanceLog $maintenanceLog,
    ): JsonResponse|RedirectResponse {
        $attributes = $request->validated();

        if (array_key_exists('is_completed', $attributes)) {
            $attributes['status'] = $attributes['is_completed']
                ? 'completed'
                : 'in_progress';
            unset($attributes['is_completed']);
        }

        $log = $this->service->updateMaintenanceLog($maintenanceLog, $attributes);

        if ($request->expectsJson()) {
            return response()->json($log);
        }

        return to_route('maintenance-logs.index')
            ->with('success', 'Maintenance log updated successfully.');
    }

    public function destroy(
        Request $request,
        MaintenanceLog $maintenanceLog,
    ): JsonResponse|RedirectResponse {
        $this->service->deleteMaintenanceLog($maintenanceLog);

        if ($request->expectsJson()) {
            return response()->json(null, 204);
        }

        return to_route('maintenance-logs.index')
            ->with('success', 'Maintenance log deleted successfully.');
    }
}
