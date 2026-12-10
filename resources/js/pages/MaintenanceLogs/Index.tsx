import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';

type MaintenanceLog = {
    id: number;
    status: string | null;
    service_type_cost: string | null;
    labor_cost: string | null;
    parts_cost: string | null;
    total_service_cost: string | null;
    vehicle?: {
        model?: string | null;
        vin?: string | null;
        license_plate?: string | null;
    } | null;
    service_type?: {
        description?: string | null;
    } | null;
    mechanic?: {
        name?: string | null;
    } | null;
};

type PaginatedItems<T> = T[] | { data: T[] };

export default function Index({ maintenanceLogs }: { maintenanceLogs: PaginatedItems<MaintenanceLog> }) {
    const items = Array.isArray(maintenanceLogs) ? maintenanceLogs : maintenanceLogs.data;

    return (
        <AppLayout breadcrumbs={[{ title: 'Maintenance Logs', href: '/maintenance-logs' }]}>
            <Head title="Maintenance Logs" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:gap-8 md:p-8">
                <div>
                    <p className="text-primary text-sm font-medium">Fleet operations</p>
                    <div className="flex items-center justify-between gap-4">
                        <h1 className="text-3xl font-semibold tracking-tight">Maintenance Logs</h1>
                        <Button asChild>
                            <Link href="/maintenance-logs/create">Add maintenance log</Link>
                        </Button>
                    </div>
                </div>
                <Card className="border-border/70 shadow-none">
                    <CardHeader className="border-b">
                        <CardTitle className="text-lg">Recent maintenance</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {items.length === 0 ? (
                            <p className="text-muted-foreground p-6 text-sm">No maintenance logs found.</p>
                        ) : (
                            <div className="divide-y">
                                {items.map((log) => (
                                    <div key={log.id} className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <p className="font-medium">
                                                {log.vehicle?.model || log.vehicle?.vin || 'Unknown vehicle'}
                                                {log.vehicle?.license_plate ? ` · ${log.vehicle.license_plate}` : ''}
                                            </p>
                                            <p className="text-muted-foreground text-sm">
                                                {log.service_type?.description || 'Maintenance service'}
                                                {log.mechanic?.name ? ` · ${log.mechanic.name}` : ''}
                                            </p>
                                            <p className="mt-2 text-sm font-semibold">
                                                Total ₱{Number(log.total_service_cost ?? 0).toFixed(2)}
                                                <span className="text-muted-foreground ml-2 font-normal">
                                                    (Service ₱{Number(log.service_type_cost ?? 0).toFixed(2)} + Labor ₱
                                                    {Number(log.labor_cost ?? 0).toFixed(2)} + Parts ₱{Number(log.parts_cost ?? 0).toFixed(2)})
                                                </span>
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="rounded-full border px-2.5 py-1 text-xs font-medium">
                                                {log.status === 'in_progress'
                                                    ? 'In progress'
                                                    : log.status === 'completed'
                                                      ? 'Completed'
                                                      : log.status || 'Pending'}
                                            </span>
                                            {log.status === 'in_progress' && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        router.patch(`/maintenance-logs/${log.id}`, { status: 'completed' }, { preserveScroll: true })
                                                    }
                                                >
                                                    Mark completed
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
