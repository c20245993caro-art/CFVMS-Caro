import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { CarFront, CheckCircle2, CirclePlus, Pencil, Search, Trash2, Wrench, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

type Vehicle = {
    id: number;
    vin: string;
    model: string;
    license_plate: string;
    status: 'Available' | 'In Service';
    created_at: string;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type VehiclesPageProps = {
    vehicles: {
        data: Vehicle[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        from: number | null;
        to: number | null;
        total: number;
    };
    filters: {
        search: string;
        status: string;
    };
    stats: {
        total: number;
        available: number;
        in_service: number;
    };
};

type VehicleForm = {
    vin: string;
    model: string;
    license_plate: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Vehicles', href: '/vehicles' },
];

const emptyForm: VehicleForm = {
    vin: '',
    model: '',
    license_plate: '',
};

function StatCard({ title, value, description, icon: Icon }: { title: string; value: number; description: string; icon: typeof CarFront }) {
    return (
        <Card className="border-border/70 shadow-none">
            <CardContent className="flex items-start justify-between p-5">
                <div className="space-y-1">
                    <p className="text-muted-foreground text-sm font-medium">{title}</p>
                    <p className="text-3xl font-semibold tracking-tight">{value.toLocaleString()}</p>
                    <p className="text-muted-foreground text-xs">{description}</p>
                </div>
                <div className="bg-muted/50 text-muted-foreground rounded-lg border p-2.5">
                    <Icon className="size-5" aria-hidden="true" />
                </div>
            </CardContent>
        </Card>
    );
}

export default function VehiclesIndex({ vehicles, filters, stats }: VehiclesPageProps) {
    const [search, setSearch] = useState(filters.search);
    const [formOpen, setFormOpen] = useState(false);
    const [vehicleToEdit, setVehicleToEdit] = useState<Vehicle | null>(null);
    const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null);
    const [notice, setNotice] = useState('');
    const form = useForm<VehicleForm>(emptyForm);
    const deleteForm = useForm({});

    const closeForm = () => {
        setFormOpen(false);
        setVehicleToEdit(null);
        form.reset();
        form.clearErrors();
    };

    const openCreateForm = () => {
        setVehicleToEdit(null);
        form.reset();
        form.clearErrors();
        setFormOpen(true);
    };

    const openEditForm = (vehicle: Vehicle) => {
        setVehicleToEdit(vehicle);
        form.setData({
            vin: vehicle.vin,
            model: vehicle.model,
            license_plate: vehicle.license_plate,
        });
        form.clearErrors();
        setFormOpen(true);
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const options = {
            onSuccess: () => {
                closeForm();
                setNotice(vehicleToEdit ? 'Vehicle details updated.' : 'Vehicle added to your fleet.');
            },
        };

        if (vehicleToEdit) {
            form.put(route('vehicles.update', vehicleToEdit.id), options);
        } else {
            form.post(route('vehicles.store'), options);
        }
    };

    const confirmDelete = () => {
        if (!vehicleToDelete) return;

        deleteForm.delete(route('vehicles.destroy', vehicleToDelete.id), {
            onSuccess: () => {
                setVehicleToDelete(null);
                setNotice('Vehicle and its maintenance history deleted.');
            },
        });
    };

    const applyFilters = (nextSearch = search, nextStatus = filters.status) => {
        router.get(
            route('vehicles.index'),
            { search: nextSearch || undefined, status: nextStatus || undefined },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Vehicles" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:gap-8 md:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="space-y-1">
                        <p className="text-primary text-sm font-medium">Fleet management</p>
                        <h1 className="text-3xl font-semibold tracking-tight">Vehicles</h1>
                        <p className="text-muted-foreground text-sm">Keep your fleet details organized and up to date.</p>
                    </div>
                    <Button onClick={openCreateForm}>
                        <CirclePlus className="size-4" aria-hidden="true" />
                        Add vehicle
                    </Button>
                </div>

                {notice && (
                    <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                        <span className="flex items-center gap-2">
                            <CheckCircle2 className="size-4" aria-hidden="true" />
                            {notice}
                        </span>
                        <button type="button" onClick={() => setNotice('')} aria-label="Dismiss notification">
                            <X className="size-4" aria-hidden="true" />
                        </button>
                    </div>
                )}

                <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Fleet overview">
                    <StatCard title="Total vehicles" value={stats.total} description="Registered in your fleet" icon={CarFront} />
                    <StatCard title="Available" value={stats.available} description="Ready for service" icon={CheckCircle2} />
                    <StatCard title="In service" value={stats.in_service} description="Currently being maintained" icon={Wrench} />
                </section>

                <Card className="border-border/70 shadow-none">
                    <CardHeader className="gap-4 border-b sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="text-lg">Fleet directory</CardTitle>
                            <CardDescription className="mt-1">Search, update, and manage your registered vehicles.</CardDescription>
                        </div>
                        <form
                            className="flex flex-col gap-2 sm:flex-row"
                            onSubmit={(event) => {
                                event.preventDefault();
                                applyFilters(search);
                            }}
                        >
                            <div className="relative min-w-0 sm:w-64">
                                <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden="true" />
                                <Input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search VIN, model, plate..."
                                    aria-label="Search vehicles"
                                    className="pl-9"
                                />
                            </div>
                            <Select value={filters.status || 'all'} onValueChange={(status) => applyFilters(search, status === 'all' ? '' : status)}>
                                <SelectTrigger className="sm:w-40" aria-label="Filter by status">
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All statuses</SelectItem>
                                    <SelectItem value="Available">Available</SelectItem>
                                    <SelectItem value="In Service">In service</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button type="submit" variant="secondary">
                                Search
                            </Button>
                        </form>
                    </CardHeader>

                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left text-sm">
                                <thead className="bg-muted/40 text-muted-foreground text-xs font-medium tracking-wide uppercase">
                                    <tr>
                                        <th className="px-6 py-3.5">Vehicle</th>
                                        <th className="px-6 py-3.5">VIN</th>
                                        <th className="px-6 py-3.5">License plate</th>
                                        <th className="px-6 py-3.5">Status</th>
                                        <th className="px-6 py-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {vehicles.data.map((vehicle) => (
                                        <tr key={vehicle.id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="bg-background text-muted-foreground rounded-md border p-2">
                                                        <CarFront className="size-4" aria-hidden="true" />
                                                    </div>
                                                    <span className="font-medium">{vehicle.model}</span>
                                                </div>
                                            </td>
                                            <td className="text-muted-foreground px-6 py-4 font-mono text-xs">{vehicle.vin}</td>
                                            <td className="px-6 py-4">
                                                <span className="bg-muted/40 rounded border px-2 py-1 font-mono text-xs tracking-wide">
                                                    {vehicle.license_plate}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        vehicle.status === 'Available'
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
                                                            : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300'
                                                    }
                                                >
                                                    <span
                                                        className={`mr-1.5 size-1.5 rounded-full ${vehicle.status === 'Available' ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                                    />
                                                    {vehicle.status}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => openEditForm(vehicle)}
                                                        aria-label={`Edit ${vehicle.model}`}
                                                        title="Edit vehicle"
                                                    >
                                                        <Pencil className="size-4" aria-hidden="true" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => setVehicleToDelete(vehicle)}
                                                        aria-label={`Delete ${vehicle.model}`}
                                                        title="Delete vehicle"
                                                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                    >
                                                        <Trash2 className="size-4" aria-hidden="true" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {vehicles.data.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-16 text-center">
                                                <div className="mx-auto flex max-w-sm flex-col items-center gap-3">
                                                    <div className="bg-muted text-muted-foreground rounded-full p-3">
                                                        <CarFront className="size-5" aria-hidden="true" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">No vehicles found</p>
                                                        <p className="text-muted-foreground mt-1 text-sm">
                                                            {filters.search || filters.status
                                                                ? 'Try adjusting your search or filters.'
                                                                : 'Add your first vehicle to start managing your fleet.'}
                                                        </p>
                                                    </div>
                                                    {!filters.search && !filters.status && (
                                                        <Button variant="outline" size="sm" onClick={openCreateForm}>
                                                            <CirclePlus className="size-4" aria-hidden="true" />
                                                            Add your first vehicle
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col items-center justify-between gap-3 border-t px-6 py-4 sm:flex-row">
                            <p className="text-muted-foreground text-sm">
                                {vehicles.total === 0
                                    ? 'No vehicles to display'
                                    : `Showing ${vehicles.from}–${vehicles.to} of ${vehicles.total} vehicles`}
                            </p>
                            <nav className="flex items-center gap-1" aria-label="Vehicle pages">
                                {vehicles.links.map((link, index) =>
                                    link.url ? (
                                        <Link
                                            key={`${link.label}-${index}`}
                                            href={link.url}
                                            preserveScroll
                                            className={`inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm transition-colors ${
                                                link.active ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted'
                                            }`}
                                            aria-current={link.active ? 'page' : undefined}
                                        >
                                            {link.label.replace('&laquo;', '‹').replace('&raquo;', '›')}
                                        </Link>
                                    ) : (
                                        <span
                                            key={`${link.label}-${index}`}
                                            className="text-muted-foreground inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm opacity-50"
                                        >
                                            {link.label.replace('&laquo;', '‹').replace('&raquo;', '›')}
                                        </span>
                                    ),
                                )}
                            </nav>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Dialog open={formOpen} onOpenChange={(open) => !open && closeForm()}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{vehicleToEdit ? 'Edit vehicle' : 'Add a vehicle'}</DialogTitle>
                        <DialogDescription>
                            {vehicleToEdit ? 'Update the details for this fleet vehicle.' : 'Enter the vehicle details to add it to your fleet.'}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submit} className="space-y-5">
                        <div className="grid gap-2">
                            <Label htmlFor="vehicle-model">Vehicle model</Label>
                            <Input
                                id="vehicle-model"
                                value={form.data.model}
                                onChange={(event) => form.setData('model', event.target.value)}
                                placeholder="e.g. Toyota Camry"
                                autoFocus
                                required
                                maxLength={255}
                                disabled={form.processing}
                            />
                            <InputError message={form.errors.model} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="vehicle-vin">Vehicle identification number (VIN)</Label>
                            <Input
                                id="vehicle-vin"
                                value={form.data.vin}
                                onChange={(event) => form.setData('vin', event.target.value.toUpperCase())}
                                placeholder="Enter the 17-character VIN"
                                className="font-mono uppercase"
                                required
                                minLength={17}
                                maxLength={17}
                                disabled={form.processing}
                            />
                            <p className="text-muted-foreground text-xs">VINs contain exactly 17 characters.</p>
                            <InputError message={form.errors.vin} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="vehicle-plate">License plate</Label>
                            <Input
                                id="vehicle-plate"
                                value={form.data.license_plate}
                                onChange={(event) => form.setData('license_plate', event.target.value.toUpperCase())}
                                placeholder="e.g. ABC-123"
                                className="font-mono uppercase"
                                required
                                maxLength={20}
                                disabled={form.processing}
                            />
                            <InputError message={form.errors.license_plate} />
                        </div>
                        <DialogFooter className="gap-2">
                            <Button type="button" variant="outline" onClick={closeForm} disabled={form.processing}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing ? 'Saving...' : vehicleToEdit ? 'Save changes' : 'Add vehicle'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={vehicleToDelete !== null} onOpenChange={(open) => !open && setVehicleToDelete(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete this vehicle?</DialogTitle>
                        <DialogDescription>
                            This will permanently delete {vehicleToDelete?.model ?? 'this vehicle'} and its associated maintenance records. This
                            action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" onClick={() => setVehicleToDelete(null)} disabled={deleteForm.processing}>
                            Cancel
                        </Button>
                        <Button type="button" variant="destructive" onClick={confirmDelete} disabled={deleteForm.processing}>
                            <Trash2 className="size-4" aria-hidden="true" />
                            {deleteForm.processing ? 'Deleting...' : 'Delete vehicle'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
