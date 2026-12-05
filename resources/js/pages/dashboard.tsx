import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { CarFront, ClipboardList, Cog, List, Wrench } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

type MaintenanceLog = {
    id: number;
    service_date: string;
    status: string;
    total_service_cost: string | null;
    vehicle?: {
        model: string;
        license_plate: string;
    } | null;
    mechanic?: {
        name: string;
    } | null;
    service_type?: {
        description: string;
    } | null;
};

type DashboardProps = {
    stats: {
        vehicles: number;
        available: number;
        in_service: number;
        mechanics: number;
        service_types: number;
        maintenance_logs: number;
        parts_used: number;
    };
    maintenanceLogs: MaintenanceLog[];
};

export default function Dashboard({ stats, maintenanceLogs }: DashboardProps) {
    const cards = [
        {
            title: 'Vehicles',
            value: stats.vehicles,
            description: `${stats.available} available`,
            icon: CarFront,
            href: '/vehicles',
        },
        {
            title: 'In service',
            value: stats.in_service,
            description: 'Vehicles currently maintained',
            icon: Wrench,
            href: '/maintenance-logs',
        },
        {
            title: 'Maintenance logs',
            value: stats.maintenance_logs,
            description: 'Total recorded services',
            icon: ClipboardList,
            href: '/maintenance-logs',
        },
        {
            title: 'Mechanics',
            value: stats.mechanics,
            description: `${stats.service_types} service types`,
            icon: Cog,
            href: '/mechanics',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:gap-8 md:p-8">
                <div className="space-y-1">
                    <p className="text-primary text-sm font-medium">Fleet operations</p>
                    <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground text-sm">Monitor vehicles and maintenance activity at a glance.</p>
                </div>

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Fleet summary">
                    {cards.map((card) => (
                        <Link key={card.title} href={card.href} className="group">
                            <Card className="border-border/70 group-hover:border-primary/40 h-full shadow-none transition-colors">
                                <CardHeader className="flex-row items-start justify-between space-y-0">
                                    <div>
                                        <CardDescription>{card.title}</CardDescription>
                                        <CardTitle className="mt-2 text-3xl">{card.value}</CardTitle>
                                    </div>
                                    <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-lg">
                                        <card.icon className="size-5" aria-hidden="true" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground text-sm">{card.description}</p>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </section>

                <Card className="border-border/70 shadow-none">
                    <CardHeader className="border-b">
                        <CardTitle className="text-lg">Recent maintenance</CardTitle>
                        <CardDescription className="mt-1">Latest recorded fleet service activity.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {maintenanceLogs.length === 0 ? (
                            <div className="text-muted-foreground p-6 text-sm">No maintenance logs recorded yet.</div>
                        ) : (
                            <div className="divide-y">
                                {maintenanceLogs.map((log) => (
                                    <Link
                                        key={log.id}
                                        href="/maintenance-logs"
                                        className="hover:bg-muted/50 flex flex-col gap-3 px-6 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-medium">
                                                {log.vehicle?.model || 'Unknown vehicle'}
                                                {log.vehicle?.license_plate ? ` · ${log.vehicle.license_plate}` : ''}
                                            </p>
                                            <p className="text-muted-foreground mt-1 text-sm">
                                                {log.service_type?.description || 'Maintenance service'}
                                                {log.mechanic?.name ? ` · ${log.mechanic.name}` : ''}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-4 text-sm">
                                            <span className="text-muted-foreground">
                                                {log.service_date ? new Date(log.service_date).toLocaleDateString() : 'Date unavailable'}
                                            </span>
                                            <span className="rounded-full border px-2.5 py-1 text-xs font-medium">{log.status || 'Pending'}</span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Link href="/parts-used">
                        <Card className="border-border/70 hover:border-primary/40 shadow-none transition-colors">
                            <CardHeader className="flex-row items-center gap-3 space-y-0">
                                <Cog className="text-primary size-5" aria-hidden="true" />
                                <div>
                                    <CardDescription>Parts used</CardDescription>
                                    <CardTitle className="mt-1 text-2xl">{stats.parts_used}</CardTitle>
                                </div>
                            </CardHeader>
                        </Card>
                    </Link>
                    <Link href="/service-types">
                        <Card className="border-border/70 hover:border-primary/40 shadow-none transition-colors">
                            <CardHeader className="flex-row items-center gap-3 space-y-0">
                                <List className="text-primary size-5" aria-hidden="true" />
                                <div>
                                    <CardDescription>Service types</CardDescription>
                                    <CardTitle className="mt-1 text-2xl">{stats.service_types}</CardTitle>
                                </div>
                            </CardHeader>
                        </Card>
                    </Link>
                </div>
            </div>
        </AppLayout>
    );
}
