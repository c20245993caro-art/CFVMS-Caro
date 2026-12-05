<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePartUsedRequest;
use App\Models\MaintenanceLog;
use App\Models\PartUsed;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PartUsedController extends Controller
{
    public function index(Request $request): Response
    {
        $query = PartUsed::with([
            'maintenanceLog:id,vehicle_id,service_type_id,service_date,status',
        ]);

        if ($request->filled('search')) {
            $query->where('part_name', 'like', '%'.$request->input('search').'%');
        }

        $partsUsed = $query->latest()->paginate(10)->withQueryString();

        return Inertia::render('PartsUsed/Index', [
            'partsUsed' => $partsUsed,
            'filters' => $request->only(['search']),
        ]);
    }

    public function create(): Response
    {
        $maintenanceLogs = MaintenanceLog::with(['vehicle:id,model,license_plate'])
            ->latest('service_date')
            ->get(['id', 'vehicle_id', 'service_date']);

        return Inertia::render('PartsUsed/Create', [
            'maintenanceLogs' => $maintenanceLogs,
        ]);
    }

    public function store(StorePartUsedRequest $request)
    {
        DB::transaction(function () use ($request): void {
            $part = PartUsed::create($request->validated());
            $part->maintenanceLog->recalculateTotal();
        });

        return to_route('parts-used.index')->with('success', 'Part added successfully.');
    }
}
