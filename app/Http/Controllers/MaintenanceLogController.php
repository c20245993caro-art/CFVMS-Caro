<?php

namespace App\Http\Controllers;

use App\Models\MaintenanceLog;
use App\Models\Vehicle;
use App\Models\Mechanic;
use App\Models\ServiceType;
use App\Http\Requests\StoreMaintenanceLogRequest;
use App\Http\Requests\UpdateMaintenanceLogRequest;
use App\Services\DomainService;

class MaintenanceLogController extends Controller
{
    protected DomainService $service;

    public function __construct(DomainService $service)
    {
        $this->service = $service;
    }

    public function index()
    {
        // Pagination and Eager Loading
        $logs = MaintenanceLog::with(['vehicle', 'mechanic', 'serviceType', 'partsUsed'])->paginate(15);
        return view('logs.index', compact('logs'));
    }

    public function create()
    {
        // Provide dependency data for the creation form
        $vehicles = Vehicle::all();
        $mechanics = Mechanic::all();
        $serviceTypes = ServiceType::all();
        
        return view('logs.create', compact('vehicles', 'mechanics', 'serviceTypes'));
    }

    public function store(StoreMaintenanceLogRequest $request)
    {
        $this->service->createMaintenanceLog($request->validated());
        return redirect()->route('logs.index')->with('success', 'Maintenance log created and vehicle marked In Service.');
    }

    public function update(UpdateMaintenanceLogRequest $request, $id)
    {
        $log = MaintenanceLog::findOrFail($id);
        $this->service->updateMaintenanceLog($log, $request->validated());
        return redirect()->route('logs.index')->with('success', 'Maintenance log updated.');
    }
}