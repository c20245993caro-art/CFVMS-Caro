<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMechanicRequest;
use App\Models\Mechanic;
use App\Services\FleetMaintenanceService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MechanicController extends Controller
{
    public function __construct(private FleetMaintenanceService $service) {}

    public function index(Request $request): Response
    {
        $mechanics = Mechanic::query()
            ->when($request->filled('search'), fn ($query) => $query->where('name', 'like', '%'.$request->input('search').'%'))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Mechanics/Index', [
            'mechanics' => $mechanics,
            'filters' => $request->only(['search']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Mechanics/Create');
    }

    public function store(StoreMechanicRequest $request)
    {
        $this->service->createMechanic($request->validated());

        return to_route('mechanics.index')->with('success', 'Mechanic added successfully.');
    }
}
