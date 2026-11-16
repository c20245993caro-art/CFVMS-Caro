import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Vehicle } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search, Wrench } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Vehicles', href: '/vehicles' },
];

type Filter = 'all' | 'Available' | 'In Service';

export default function VehiclesIndex({ vehicles }: { vehicles: Vehicle[] }) {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<Filter>('all');
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const filtered = vehicles.filter((v) => {
        const matchesFilter = filter === 'all' || v.status === filter;
        const q = search.toLowerCase();
        const matchesSearch =
            !q ||
            v.vin.toLowerCase().includes(q) ||
            v.model.toLowerCase().includes(q) ||
            v.license_plate.toLowerCase().includes(q);
        return matchesFilter && matchesSearch;
    });

    const counts = {
        all: vehicles.length,
        Available: vehicles.filter((v) => v.status === 'Available').length,
        'In Service': vehicles.filter((v) => v.status === 'In Service').length,
    };

    function handleDelete(id: number) {
        if (!confirm('Delete this vehicle? This cannot be undone.')) return;
        setDeletingId(id);
        router.delete(`/vehicles/${id}`, {
            onFinish: () => setDeletingId(null),
        });
    }

    const tabs: { label: string; value: Filter }[] = [
        { label: `All (${counts.all})`, value: 'all' },
        { label: `Available (${counts.Available})`, value: 'Available' },
        { label: `In Service (${counts['In Service']})`, value: 'In Service' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Vehicles" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">Vehicles</h1>
                        <p className="text-sm text-muted-foreground">Manage your fleet vehicles</p>
                    </div>
                    <Button asChild>
                        <Link href="/vehicles/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Vehicle
                        </Link>
                    </Button>
                </div>

                {/* Filters + Search */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    {/* Filter tabs */}
                    <div className="flex gap-1 rounded-lg border bg-muted p-1">
                        {tabs.map((tab) => (
                            <button
                                key={tab.value}
                                onClick={() => setFilter(tab.value)}
                                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                                    filter === tab.value
                                        ? 'bg-background text-foreground shadow-sm'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Search */}
                    <div className="relative w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search VIN, model, plate…"
                            className="pl-9"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* Table */}
                {filtered.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-16 text-center">
                        <Wrench className="h-8 w-8 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                            {vehicles.length === 0 ? 'No vehicles yet — add one to get started.' : 'No vehicles match your search.'}
                        </p>
                        {vehicles.length === 0 && (
                            <Button size="sm" asChild className="mt-2">
                                <Link href="/vehicles/create">Add Vehicle</Link>
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-xl border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50">
                                <tr>
                                    <th className="px-4 py-3 text-left font-medium">VIN</th>
                                    <th className="px-4 py-3 text-left font-medium">Model</th>
                                    <th className="px-4 py-3 text-left font-medium">License Plate</th>
                                    <th className="px-4 py-3 text-left font-medium">Status</th>
                                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {filtered.map((v) => (
                                    <tr key={v.id} className="hover:bg-muted/30 transition-colors">
                                        <td className="px-4 py-3 font-mono text-xs">{v.vin}</td>
                                        <td className="px-4 py-3">{v.model}</td>
                                        <td className="px-4 py-3 font-mono text-xs">{v.license_plate}</td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={v.status} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-2">
                                                {v.status === 'Available' && (
                                                    <Button size="sm" variant="outline" asChild>
                                                        <Link href={`/maintenance-logs/create?vehicle_id=${v.id}`}>
                                                            <Wrench className="mr-1 h-3 w-3" />
                                                            Open Maintenance
                                                        </Link>
                                                    </Button>
                                                )}
                                                <Button size="sm" variant="outline" asChild>
                                                    <Link href={`/vehicles/${v.id}/edit`}>Edit</Link>
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    disabled={deletingId === v.id}
                                                    onClick={() => handleDelete(v.id)}
                                                >
                                                    {deletingId === v.id ? 'Deleting…' : 'Delete'}
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

function StatusBadge({ status }: { status: Vehicle['status'] }) {
    return (
        <Badge
            className={
                status === 'Available'
                    ? 'bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900 dark:text-green-200'
                    : 'bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-900 dark:text-amber-200'
            }
        >
            {status}
        </Badge>
    );
}
