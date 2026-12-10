import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';

type Option = { id: number; name?: string; vin?: string; model?: string; license_plate?: string; description?: string; price?: string };

type PartInput = {
    part_name: string;
    quantity: string;
    cost: string;
};

type FormData = {
    vehicle_id: number | '';
    mechanic_id: number | '';
    service_type_id: number | '';
    service_date: string;
    labor_cost: string;
    parts: PartInput[];
    status: 'in_progress' | 'completed';
};

export default function Create({ vehicles, mechanics, service_types }: { vehicles: Option[]; mechanics: Option[]; service_types: Option[] }) {
    const form = useForm<FormData>({
        vehicle_id: '',
        mechanic_id: '',
        service_type_id: '',
        service_date: new Date().toISOString().slice(0, 10),
        labor_cost: '0',
        parts: [],
        status: 'in_progress',
    });

    const partsCost = form.data.parts.reduce((total, part) => total + (Number(part.cost) || 0), 0);
    const selectedServiceType = service_types.filter((option) => option.id === form.data.service_type_id)[0];
    const serviceTypeCost = Number(selectedServiceType?.price ?? 0);
    const totalCost = serviceTypeCost + partsCost + (Number(form.data.labor_cost) || 0);

    function updatePart(index: number, field: keyof PartInput, value: string) {
        form.setData(
            'parts',
            form.data.parts.map((part, partIndex) => (partIndex === index ? { ...part, [field]: value } : part)),
        );
    }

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
                                onChange={(event) => {
                                    const serviceTypeId = event.target.value ? Number(event.target.value) : '';
                                    form.setData('service_type_id', serviceTypeId);
                                }}
                                required
                            >
                                <option value="">Select a service type</option>
                                {service_types.map((serviceType) => (
                                    <option key={serviceType.id} value={serviceType.id}>
                                        {serviceType.description} · ₱{Number(serviceType.price ?? 0).toFixed(2)}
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
                                type="text"
                                inputMode="decimal"
                                maxLength={9}
                                pattern="[0-9]{1,6}(\.[0-9]{1,2})?"
                                value={form.data.labor_cost}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    if (/^\d{0,6}(\.\d{0,2})?$/.test(value)) form.setData('labor_cost', value);
                                }}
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
                    <section className="space-y-4 rounded-lg border p-4" aria-labelledby="parts-heading">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <h2 id="parts-heading" className="font-semibold">
                                    Parts used
                                </h2>
                                <p className="text-muted-foreground mt-1 text-sm">Enter each part and its total line cost.</p>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => form.setData('parts', [...form.data.parts, { part_name: '', quantity: '1', cost: '0' }])}
                            >
                                <Plus className="size-4" aria-hidden="true" />
                                Add part
                            </Button>
                        </div>
                        {form.data.parts.length > 0 && (
                            <div className="space-y-3">
                                {form.data.parts.map((part, index) => (
                                    <div key={index} className="bg-muted/30 grid gap-3 rounded-md p-3 sm:grid-cols-[minmax(0,1fr)_8rem_10rem_auto]">
                                        <div className="space-y-1.5">
                                            <label htmlFor={`part-name-${index}`} className="text-sm font-medium">
                                                Part name
                                            </label>
                                            <Input
                                                id={`part-name-${index}`}
                                                value={part.part_name}
                                                onChange={(event) => updatePart(index, 'part_name', event.target.value)}
                                                maxLength={255}
                                                required
                                            />
                                            {form.errors[`parts.${index}.part_name` as keyof typeof form.errors] && (
                                                <p className="text-destructive text-sm">
                                                    {form.errors[`parts.${index}.part_name` as keyof typeof form.errors]}
                                                </p>
                                            )}
                                        </div>
                                        <div className="space-y-1.5">
                                            <label htmlFor={`part-quantity-${index}`} className="text-sm font-medium">
                                                Quantity
                                            </label>
                                            <Input
                                                id={`part-quantity-${index}`}
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={6}
                                                value={part.quantity}
                                                onChange={(event) => {
                                                    const value = event.target.value;
                                                    if (/^\d{0,6}$/.test(value)) updatePart(index, 'quantity', value);
                                                }}
                                                required
                                            />
                                            {form.errors[`parts.${index}.quantity` as keyof typeof form.errors] && (
                                                <p className="text-destructive text-sm">
                                                    {form.errors[`parts.${index}.quantity` as keyof typeof form.errors]}
                                                </p>
                                            )}
                                        </div>
                                        <div className="space-y-1.5">
                                            <label htmlFor={`part-cost-${index}`} className="text-sm font-medium">
                                                Total cost (₱)
                                            </label>
                                            <Input
                                                id={`part-cost-${index}`}
                                                type="text"
                                                inputMode="decimal"
                                                maxLength={9}
                                                value={part.cost}
                                                onChange={(event) => {
                                                    const value = event.target.value;
                                                    if (/^\d{0,6}(\.\d{0,2})?$/.test(value)) updatePart(index, 'cost', value);
                                                }}
                                                required
                                            />
                                            {form.errors[`parts.${index}.cost` as keyof typeof form.errors] && (
                                                <p className="text-destructive text-sm">
                                                    {form.errors[`parts.${index}.cost` as keyof typeof form.errors]}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex items-end">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`Remove part ${index + 1}`}
                                                onClick={() =>
                                                    form.setData(
                                                        'parts',
                                                        form.data.parts.filter((_, partIndex) => partIndex !== index),
                                                    )
                                                }
                                            >
                                                <Trash2 className="size-4" aria-hidden="true" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        {form.errors.parts && <p className="text-destructive text-sm">{form.errors.parts}</p>}
                    </section>
                    <div className="bg-muted/40 flex items-center justify-between rounded-lg px-4 py-3">
                        <div>
                            <p className="font-semibold">Total service cost</p>
                            <p className="text-muted-foreground mt-1 text-xs">
                                Service type ₱{serviceTypeCost.toFixed(2)} + labor ₱{(Number(form.data.labor_cost) || 0).toFixed(2)} + parts ₱
                                {partsCost.toFixed(2)}
                            </p>
                        </div>
                        <p className="text-lg font-bold tabular-nums">₱{totalCost.toFixed(2)}</p>
                    </div>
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
