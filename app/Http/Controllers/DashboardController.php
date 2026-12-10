<?php

namespace App\Http\Controllers;

use App\Models\MaintenanceLog;
use App\Models\ServiceType;
use App\Models\Vehicle;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    // ── GET /api/dashboard/kpis ───────────────────────────────────────────────
    public function kpis(): JsonResponse
    {
        $totalVehicles    = Vehicle::count();
        $available        = Vehicle::where('status', 'Available')->count();
        $inService        = Vehicle::where('status', 'In Service')->count();
        $openLogs         = MaintenanceLog::where('status', 'in_progress')->count();

        // "vs last week" — compare with vehicles added / logs opened last week
        $lastWeekVehicles = Vehicle::whereBetween('created_at', [
            now()->subWeeks(2)->startOfWeek(),
            now()->subWeek()->endOfWeek(),
        ])->count();

        $lastWeekOpen = MaintenanceLog::where('status', 'in_progress')
            ->whereBetween('created_at', [
                now()->subWeeks(2)->startOfWeek(),
                now()->subWeek()->endOfWeek(),
            ])->count();

        return response()->json([
            'total_vehicles'   => $totalVehicles,
            'available'        => $available,
            'in_service'       => $inService,
            'open_logs'        => $openLogs,
            'vs_last_week'     => [
                'total_vehicles' => $totalVehicles - $lastWeekVehicles,
                'open_logs'      => $openLogs - $lastWeekOpen,
            ],
        ]);
    }

    // ── GET /api/dashboard/fleet-status ──────────────────────────────────────
    public function fleetStatus(): JsonResponse
    {
        $available = Vehicle::where('status', 'Available')->count();
        $inService = Vehicle::where('status', 'In Service')->count();

        return response()->json([
            'total'  => $available + $inService,
            'slices' => [
                ['name' => 'Available',   'value' => $available, 'color' => '#10B981'],
                ['name' => 'In Service',  'value' => $inService, 'color' => '#F59E0B'],
            ],
        ]);
    }

    // ── GET /api/dashboard/weekly-logs ───────────────────────────────────────
    public function weeklyLogs(): JsonResponse
    {
        $days = collect();
        for ($i = 6; $i >= 0; $i--) {
            $date  = now()->subDays($i);
            $count = MaintenanceLog::whereDate('service_date', $date->toDateString())->count();
            $days->push([
                'day'   => $date->format('D'),   // Mon, Tue …
                'date'  => $date->toDateString(),
                'count' => $count,
            ]);
        }

        return response()->json($days);
    }

    // ── GET /api/dashboard/in-service ────────────────────────────────────────
    public function inService(): JsonResponse
    {
        $logs = MaintenanceLog::with(['vehicle', 'mechanic'])
            ->where('status', 'in_progress')
            ->orderBy('created_at')
            ->get()
            ->map(fn ($log) => [
                'log_id'       => $log->id,
                'vin'          => $log->vehicle?->vin,
                'model'        => $log->vehicle?->model,
                'license_plate'=> $log->vehicle?->license_plate,
                'mechanic'     => $log->mechanic?->name,
                'started_at'   => $log->created_at->toIso8601String(),
            ]);

        return response()->json($logs);
    }

    // ── GET /api/dashboard/top-services ──────────────────────────────────────
    public function topServices(): JsonResponse
    {
        $results = MaintenanceLog::selectRaw('service_type_id, count(*) as total')
            ->groupBy('service_type_id')
            ->orderByDesc('total')
            ->limit(5)
            ->with('serviceType')
            ->get()
            ->map(fn ($row) => [
                'name'  => $row->serviceType?->description ?? 'Unknown',
                'count' => $row->total,
            ]);

        return response()->json($results);
    }

    // ── GET /api/dashboard/activity ──────────────────────────────────────────
    public function activity(): JsonResponse
    {
        $opened = MaintenanceLog::with(['vehicle'])
            ->orderByDesc('created_at')
            ->limit(10)
            ->get()
            ->map(fn ($log) => [
                'type'    => $log->status === 'completed' ? 'completed' : 'opened',
                'message' => $log->status === 'completed'
                    ? "Maintenance completed for {$log->vehicle?->vin}"
                    : "Maintenance opened for {$log->vehicle?->vin}",
                'time'    => $log->updated_at->toIso8601String(),
            ]);

        return response()->json($opened);
    }

    // ── GET /api/dashboard/costs ──────────────────────────────────────────────
    public function costs(): JsonResponse
    {
        $start = now()->startOfMonth();
        $end   = now()->endOfMonth();

        $rows = MaintenanceLog::whereBetween('service_date', [$start, $end])
            ->selectRaw('sum(parts_cost) as parts, sum(service_type_cost) as service, sum(labor_cost) as labor, sum(total_service_cost) as total')
            ->first();

        return response()->json([
            'parts_cost'  => round((float) ($rows->parts  ?? 0), 2),
            'service_type_cost' => round((float) ($rows->service ?? 0), 2),
            'labor_cost'  => round((float) ($rows->labor  ?? 0), 2),
            'total_cost'  => round((float) ($rows->total  ?? 0), 2),
            'month'       => now()->format('F Y'),
        ]);
    }

    // ── POST /api/maintenance/:id/complete ────────────────────────────────────
    public function complete(MaintenanceLog $maintenanceLog): JsonResponse
    {
        if ($maintenanceLog->status === 'completed') {
            return response()->json(['message' => 'Already completed.'], 422);
        }

        $maintenanceLog->update(['status' => 'completed']);
        $maintenanceLog->vehicle?->update(['status' => 'Available']);

        return response()->json(['message' => 'Vehicle marked Available.']);
    }
}
