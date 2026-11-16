import { CostSummary } from '@/components/dashboard/cost-summary';
import { FleetStatusDonut } from '@/components/dashboard/fleet-status-donut';
import { InServiceTable } from '@/components/dashboard/in-service-table';
import { KpiCards } from '@/components/dashboard/kpi-cards';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { TopServiceTypes } from '@/components/dashboard/top-service-types';
import { WeeklyLogsBar } from '@/components/dashboard/weekly-logs-bar';
import {
    ChartSkeleton,
    CostSkeleton,
    KpiSkeleton,
    ListSkeleton,
    TableSkeleton,
    TimelineSkeleton,
} from '@/components/dashboard/widget-skeleton';
import { toast } from '@/hooks/use-toast';
import { ToastContainer } from '@/components/toast-container';
import {
    dashboardApi,
    MOCK_MODE,
    type ActivityEvent,
    type CostData,
    type FleetStatusData,
    type InServiceRow,
    type KpiData,
    type TopService,
    type WeeklyDay,
} from '@/lib/dashboard-api';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

// ── Generic async-fetch hook ──────────────────────────────────────────────────
function useFetch<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
    const [data,    setData]    = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    const [error,   setError]   = useState<string | null>(null);

    const run = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            setData(await fetcher());
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);

    useEffect(() => { void run(); }, [run]);

    return { data, loading, error, refetch: run };
}

// ── Error banner ──────────────────────────────────────────────────────────────
function ErrorBanner({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{message}</span>
            <button
                onClick={onRetry}
                className="flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700"
            >
                <RefreshCw className="h-3 w-3" />
                Retry
            </button>
        </div>
    );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export default function Dashboard() {
    const kpis       = useFetch<KpiData>(dashboardApi.fetchKpis,        []);
    const fleet      = useFetch<FleetStatusData>(dashboardApi.fetchFleetStatus, []);
    const weekly     = useFetch<WeeklyDay[]>(dashboardApi.fetchWeeklyLogs, []);
    const inService  = useFetch<InServiceRow[]>(dashboardApi.fetchInService,   []);
    const topSvc     = useFetch<TopService[]>(dashboardApi.fetchTopServices,  []);
    const activity   = useFetch<ActivityEvent[]>(dashboardApi.fetchActivity,    []);
    const costs      = useFetch<CostData>(dashboardApi.fetchCosts,       []);

    // Auto-refresh KPIs + in-service table every 30 s
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    useEffect(() => {
        timerRef.current = setInterval(() => {
            void kpis.refetch();
            void inService.refetch();
        }, 30_000);
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function handleComplete(logId: number) {
        try {
            await dashboardApi.completeMaintenance(logId);
            toast('Vehicle marked Available', 'success');
            void kpis.refetch();
            void inService.refetch();
            void activity.refetch();
            void fleet.refetch();
        } catch (e) {
            toast(e instanceof Error ? e.message : 'Failed to complete job', 'error');
        }
    }

    const anyError = [kpis, fleet, weekly, inService, topSvc, activity, costs]
        .find((s) => s.error)?.error ?? null;

    function retryAll() {
        void kpis.refetch();
        void fleet.refetch();
        void weekly.refetch();
        void inService.refetch();
        void topSvc.refetch();
        void activity.refetch();
        void costs.refetch();
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="min-h-full bg-[#F9FAFB] p-6">
                {/* Page header */}
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Fleet Dashboard</h1>
                        <p className="mt-0.5 text-sm text-gray-500">
                            Commercial Fleet Vehicle Maintenance System
                            {MOCK_MODE && (
                                <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                                    MOCK MODE
                                </span>
                            )}
                        </p>
                    </div>
                    <button
                        onClick={retryAll}
                        className="flex items-center gap-1.5 rounded-md border bg-white px-3 py-2 text-sm font-medium text-gray-600 shadow-sm hover:bg-gray-50 transition-colors"
                    >
                        <RefreshCw className="h-4 w-4" />
                        Refresh
                    </button>
                </div>

                {/* Global error banner */}
                {anyError && (
                    <div className="mb-6">
                        <ErrorBanner message={anyError} onRetry={retryAll} />
                    </div>
                )}

                {/* ── Widget grid ─────────────────────────────────────────── */}
                <div className="flex flex-col gap-6">

                    {/* Row 1 — KPI cards */}
                    {kpis.loading ? <KpiSkeleton /> : kpis.data ? (
                        <KpiCards data={kpis.data} />
                    ) : null}

                    {/* Row 2 — Donut + Bar chart */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {fleet.loading ? <ChartSkeleton height={220} /> : fleet.data ? (
                            <FleetStatusDonut data={fleet.data} />
                        ) : null}

                        {weekly.loading ? <ChartSkeleton height={220} /> : weekly.data ? (
                            <WeeklyLogsBar data={weekly.data} />
                        ) : null}
                    </div>

                    {/* Row 3 — In-Service table (full width) */}
                    {inService.loading ? <TableSkeleton /> : inService.data ? (
                        <InServiceTable rows={inService.data} onComplete={handleComplete} />
                    ) : null}

                    {/* Row 4 — Top Services + Recent Activity + Cost Summary */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {topSvc.loading ? <ListSkeleton /> : topSvc.data ? (
                            <TopServiceTypes data={topSvc.data} />
                        ) : null}

                        {activity.loading ? <TimelineSkeleton /> : activity.data ? (
                            <RecentActivity events={activity.data} />
                        ) : null}

                        {costs.loading ? <CostSkeleton /> : costs.data ? (
                            <CostSummary data={costs.data} />
                        ) : null}
                    </div>

                </div>
            </div>

            <ToastContainer />
        </AppLayout>
    );
}
