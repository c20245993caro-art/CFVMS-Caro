import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Option = { id: number; name?: string; vin?: string; model?: string; license_plate?: string; description?: string };

type FormData = {
    vehicle_id: number | '';
    mechanic_id: number | '';
    service_type_id: number | '';
    service_date: string;
    labor_cost: string;
    status: 'in_progress' | 'completed';
};

export default function Create({ vehicles, mechanics, service_types }: { vehicles: Option[]; mechanics: Option[]; service_types: Option[] }) {
    const form = useForm<FormData>({
        vehicle_id: '',
        mechanic_id: '',
        service_type_id: '',
        service_date: new Date().toISOString().slice(0, 10),
        labor_cost: '0',
        status: 'in_progress',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/maintenance-logs');
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Maintenance Logs', href: '/maintenance-logs' },
                { title: 'Add maintenance log', href: '/maintenance-logs/create' },
            ]}
        >
            <Head title="Add maintenance log" />
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-8">
                <div>
                    <p className="text-primary text-sm font-medium">Fleet operations</p>
                    <h1 className="text-3xl font-semibold tracking-tight">Add maintenance log</h1>
                </div>
                <form onSubmit={submit} className="space-y-5 rounded-xl border p-6">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="space-y-2">
                            <label htmlFor="vehicle_id" className="text-sm font-medium">
                                Vehicle
                            </label>
                            <select
                                id="vehicle_id"
                                className="border-input bg-background h-10 w-full rounded-md border px-3 text-sm"
                                value={form.data.vehicle_id}
                                onChange={(event) => form.setData('vehicle_id', event.target.value ? Number(event.target.value) : '')}
                                required
                            >
                                <option value="">Select a vehicle</option>
                                {vehicles.map((vehicle) => (
                                    <option key={vehicle.id} value={vehicle.id}>
                                        {vehicle.model} · {vehicle.license_plate || vehicle.vin}
                                    </option>
                                ))}
                            </select>
                            {form.errors.vehicle_id && <p className="text-destructive text-sm">{form.errors.vehicle_id}</p>}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="mechanic_id" className="text-sm font-medium">
                                Mechanic
                            </label>
                            <select
                                id="mechanic_id"
                                className="border-input bg-background h-10 w-full rounded-md border px-3 text-sm"
                                value={form.data.mechanic_id}
                                onChange={(event) => form.setData('mechanic_id', event.target.value ? Number(event.target.value) : '')}
                                required
                            >
                                <option value="">Select a mechanic</option>
                                {mechanics.map((mechanic) => (
                                    <option key={mechanic.id} value={mechanic.id}>
                                        {mechanic.name}
                                    </option>
                                ))}
                            </select>
                            {form.errors.mechanic_id && <p className="text-destructive text-sm">{form.errors.mechanic_id}</p>}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="service_type_id" className="text-sm font-medium">
                                Service type
                            </label>
                            <select
                                id="service_type_id"
                                className="border-input bg-background h-10 w-full rounded-md border px-3 text-sm"
                                value={form.data.service_type_id}
                                onChange={(event) => form.setData('service_type_id', event.target.value ? Number(event.target.value) : '')}
                                required
                            >
                                <option value="">Select a service type</option>
                                {service_types.map((serviceType) => (
                                    <option key={serviceType.id} value={serviceType.id}>
                                        {serviceType.description}
                                    </option>
                                ))}
                            </select>
                            {form.errors.service_type_id && <p className="text-destructive text-sm">{form.errors.service_type_id}</p>}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="service_date" className="text-sm font-medium">
                                Service date
                            </label>
                            <Input
                                id="service_date"
                                type="date"
                                value={form.data.service_date}
                                onChange={(event) => form.setData('service_date', event.target.value)}
                                required
                            />
                            {form.errors.service_date && <p className="text-destructive text-sm">{form.errors.service_date}</p>}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="labor_cost" className="text-sm font-medium">
                                Labor cost
                            </label>
                            <Input
                                id="labor_cost"
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.data.labor_cost}
                                onChange={(event) => form.setData('labor_cost', event.target.value)}
                                required
                            />
                            {form.errors.labor_cost && <p className="text-destructive text-sm">{form.errors.labor_cost}</p>}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="status" className="text-sm font-medium">
                                Status
                            </label>
                            <select
                                id="status"
                                className="border-input bg-background h-10 w-full rounded-md border px-3 text-sm"
                                value={form.data.status}
                                onChange={(event) => form.setData('status', event.target.value as FormData['status'])}
                            >
                                <option value="in_progress">In progress</option>
                                <option value="completed">Completed</option>
                            </select>
                            {form.errors.status && <p className="text-destructive text-sm">{form.errors.status}</p>}
                        </div>
                    </div>
                    <p className="text-muted-foreground text-sm">Add parts after saving this log. Parts and total costs update automatically.</p>
                    <div className="flex gap-3">
                        <Button type="submit" disabled={form.processing}>
                            Save maintenance log
                        </Button>
                        <Button asChild type="button" variant="outline">
                            <Link href="/maintenance-logs">Cancel</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
