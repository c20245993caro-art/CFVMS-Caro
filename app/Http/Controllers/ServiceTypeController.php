<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreServiceTypeRequest;
use App\Models\ServiceType;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ServiceTypeController extends Controller
{
    public function index(Request $request): Response
    {
        $query = ServiceType::select(['id', 'description']);

        if ($request->filled('search')) {
            $query->where('description', 'like', '%'.$request->input('search').'%');
        }

        $serviceTypes = $query->latest('id')->paginate(10)->withQueryString();

        return Inertia::render('ServiceTypes/Index', [
            'serviceTypes' => $serviceTypes,
            'filters' => $request->only(['search']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('ServiceTypes/Create');
    }

    public function store(StoreServiceTypeRequest $request)
    {
        ServiceType::create($request->validated());

        return to_route('service-types.index')->with('success', 'Service type added successfully.');
    }
}
