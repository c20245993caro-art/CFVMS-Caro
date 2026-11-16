// ─────────────────────────────────────────────────────────────────────────────
// Dashboard API client
// Set MOCK_MODE = true to run with static data when the backend is not running.
// ─────────────────────────────────────────────────────────────────────────────

export const MOCK_MODE = (import.meta.env.VITE_MOCK_MODE ?? 'false') === 'true';

// ── Shape types ───────────────────────────────────────────────────────────────

export interface KpiData {
    total_vehicles: number;
    available: number;
    in_service: number;
    open_logs: number;
    vs_last_week: { total_vehicles: number; open_logs: number };
}

export interface FleetSlice {
    name: string;
    value: number;
    color: string;
}

export interface FleetStatusData {
    total: number;
    slices: FleetSlice[];
}

export interface WeeklyDay {
    day: string;
    date: string;
    count: number;
}

export interface InServiceRow {
    log_id: number;
    vin: string;
    model: string;
    license_plate: string;
    mechanic: string;
    started_at: string;
}

export interface TopService {
    name: string;
    count: number;
}

export interface ActivityEvent {
    type: 'opened' | 'completed';
    message: string;
    time: string;
}

export interface CostData {
    parts_cost: number;
    labor_cost: number;
    total_cost: number;
    month: string;
}

// ── Mock data ─────────────────────────────────────────────────────────────────

const MOCK_KPIS: KpiData = {
    total_vehicles: 12,
    available: 8,
    in_service: 4,
    open_logs: 4,
    vs_last_week: { total_vehicles: 2, open_logs: -1 },
};

const MOCK_FLEET_STATUS: FleetStatusData = {
    total: 12,
    slices: [
        { name: 'Available',  value: 8, color: '#10B981' },
        { name: 'In Service', value: 4, color: '#F59E0B' },
    ],
};

const MOCK_WEEKLY: WeeklyDay[] = (() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day, i) => ({
        day,
        date: new Date(Date.now() - (6 - i) * 86400000).toISOString().split('T')[0],
        count: [2, 5, 3, 7, 4, 1, 0][i],
    }));
})();

const MOCK_IN_SERVICE: InServiceRow[] = [
    {
        log_id: 1,
        vin: '2T1BURHE0JC027500',
        model: 'Toyota Corolla 2018',
        license_plate: 'XYZ9876',
        mechanic: 'James Rivera',
        started_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    },
    {
        log_id: 2,
        vin: '1HGCM82633A004352',
        model: 'Honda Accord 2003',
        license_plate: 'ABC1234',
        mechanic: 'Sandra Okonkwo',
        started_at: new Date(Date.now() - 25 * 3600 * 1000).toISOString(),
    },
];

const MOCK_TOP_SERVICES: TopService[] = [
    { name: 'Oil Change',        count: 18 },
    { name: 'Brake Inspection',  count: 11 },
    { name: 'Tire Rotation',     count:  9 },
    { name: 'Engine Tune-Up',    count:  5 },
    { name: 'AC Service',        count:  3 },
];

const MOCK_ACTIVITY: ActivityEvent[] = [
    { type: 'opened',    message: 'Maintenance opened for 2T1BURHE0JC027500',    time: new Date(Date.now() - 2 * 3600000).toISOString() },
    { type: 'completed', message: 'Maintenance completed for 3VWFE21C04M000001', time: new Date(Date.now() - 5 * 3600000).toISOString() },
    { type: 'opened',    message: 'Maintenance opened for 1HGCM82633A004352',    time: new Date(Date.now() - 8 * 3600000).toISOString() },
    { type: 'completed', message: 'Maintenance completed for 2T1BURHE0JC027500', time: new Date(Date.now() - 26 * 3600000).toISOString() },
    { type: 'opened',    message: 'Maintenance opened for 3VWFE21C04M000001',    time: new Date(Date.now() - 30 * 3600000).toISOString() },
    { type: 'completed', message: 'Maintenance completed for 1HGCM82633A004352', time: new Date(Date.now() - 48 * 3600000).toISOString() },
    { type: 'opened',    message: 'Maintenance opened for 2T1BURHE0JC027500',    time: new Date(Date.now() - 52 * 3600000).toISOString() },
    { type: 'completed', message: 'Maintenance completed for 3VWFE21C04M000001', time: new Date(Date.now() - 60 * 3600000).toISOString() },
    { type: 'opened',    message: 'Maintenance opened for 1HGCM82633A004352',    time: new Date(Date.now() - 72 * 3600000).toISOString() },
    { type: 'completed', message: 'Maintenance completed for 2T1BURHE0JC027500', time: new Date(Date.now() - 80 * 3600000).toISOString() },
];

const MOCK_COSTS: CostData = {
    parts_cost:  1240.50,
    labor_cost:  2890.00,
    total_cost:  4130.50,
    month: 'November 2026',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

async function get<T>(path: string): Promise<T> {
    const res = await fetch(`/api/${path}`, {
        headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`API ${path} failed: ${res.status}`);
    return res.json() as Promise<T>;
}

async function post<T>(path: string, body?: unknown): Promise<T> {
    const token = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement | null)?.content ?? '';
    const res = await fetch(`/api/${path}`, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': token,
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
        const data = await res.json().catch(() => ({})) as Record<string, unknown>;
        throw new Error((data.message as string) ?? `API ${path} failed: ${res.status}`);
    }
    return res.json() as Promise<T>;
}

function delay<T>(data: T, ms = 600): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

// ── Public API ────────────────────────────────────────────────────────────────

export const dashboardApi = {
    fetchKpis:       (): Promise<KpiData>         => MOCK_MODE ? delay(MOCK_KPIS)         : get('dashboard/kpis'),
    fetchFleetStatus:(): Promise<FleetStatusData>  => MOCK_MODE ? delay(MOCK_FLEET_STATUS) : get('dashboard/fleet-status'),
    fetchWeeklyLogs: (): Promise<WeeklyDay[]>      => MOCK_MODE ? delay(MOCK_WEEKLY)       : get('dashboard/weekly-logs'),
    fetchInService:  (): Promise<InServiceRow[]>   => MOCK_MODE ? delay(MOCK_IN_SERVICE)   : get('dashboard/in-service'),
    fetchTopServices:(): Promise<TopService[]>     => MOCK_MODE ? delay(MOCK_TOP_SERVICES) : get('dashboard/top-services'),
    fetchActivity:   (): Promise<ActivityEvent[]>  => MOCK_MODE ? delay(MOCK_ACTIVITY)     : get('dashboard/activity'),
    fetchCosts:      (): Promise<CostData>         => MOCK_MODE ? delay(MOCK_COSTS)        : get('dashboard/costs'),

    completeMaintenance(logId: number): Promise<{ message: string }> {
        if (MOCK_MODE) return delay({ message: 'Vehicle marked Available.' });
        return post(`maintenance/${logId}/complete`);
    },
};

// ── Time helper (exported for widgets) ───────────────────────────────────────
export function timeAgo(isoString: string): string {
    const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
    if (diff < 60)   return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
}
