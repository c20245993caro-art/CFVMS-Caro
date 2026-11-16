<?php

namespace App\Http\Controllers;

use App\Models\MaintenanceLog;
use App\Models\Vehicle;
use App\Models\Mechanic;
use App\Models\ServiceType;
use App\Http\Requests\StoreMaintenanceLogRequest;
use App\Http\Requests\UpdateMaintenanceLogRequest;
use App\Services\DomainService;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class MaintenanceLogController extends Controller
{
    protected DomainService $service;

    public function __construct(DomainService $service)
    {
        $this->service = $service;
    }

    public function index(): Response
    {
        $logs = MaintenanceLog::with(['vehicle', 'mechanic', 'serviceType', 'partsUsed'])
            ->orderByDesc('service_date')
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('maintenance-logs/index', [
            'logs' => $logs,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('maintenance-logs/create', [
            'vehicles'     => Vehicle::where('status', 'Available')->get(['id', 'vin', 'model', 'license_plate']),
            'mechanics'    => Mechanic::orderBy('name')->get(['id', 'name', 'phone']),
            'serviceTypes' => ServiceType::orderBy('description')->get(['id', 'description']),
        ]);
    }

    public function store(StoreMaintenanceLogRequest $request): RedirectResponse
    {
        $this->service->createMaintenanceLog($request->validated());

        return redirect()->route('maintenance-logs.index')
            ->with('success', 'Maintenance log opened — vehicle marked In Service.');
    }

    public function update(UpdateMaintenanceLogRequest $request, MaintenanceLog $maintenanceLog): RedirectResponse
    {
        $this->service->updateMaintenanceLog($maintenanceLog, $request->validated());

        $message = $request->validated()['is_completed'] ?? false
            ? 'Maintenance completed — vehicle marked Available.'
            : 'Maintenance log updated.';

        return redirect()->route('maintenance-logs.index')
            ->with('success', $message);
    }

    public function destroy(MaintenanceLog $maintenanceLog): RedirectResponse
    {
        $vehicle = $maintenanceLog->vehicle;
        $maintenanceLog->delete();
        $vehicle?->update(['status' => 'Available']);

        return redirect()->route('maintenance-logs.index')
            ->with('success', 'Maintenance log deleted.');
    }
}
