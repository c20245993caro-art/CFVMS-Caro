import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type MaintenanceLogOption = {
    id: number;
    service_date: string;
    vehicle?: { model: string; license_plate: string };
};

type FormData = {
    maintenance_log_id: number | '';
    part_name: string;
    quantity: string;
    cost: string;
};

export default function Create({ maintenanceLogs }: { maintenanceLogs: MaintenanceLogOption[] }) {
    const form = useForm<FormData>({
        maintenance_log_id: '',
        part_name: '',
        quantity: '1',
        cost: '0',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/parts-used');
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Parts Used', href: '/parts-used' },
                { title: 'Add part', href: '/parts-used/create' },
            ]}
        >
            <Head title="Add part used" />
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 md:p-8">
                <div>
                    <p className="text-primary text-sm font-medium">Fleet operations</p>
                    <h1 className="text-3xl font-semibold tracking-tight">Add part used</h1>
                </div>
                {maintenanceLogs.length === 0 ? (
                    <div className="space-y-3 rounded-xl border p-6">
                        <p>Create a maintenance log before recording a part.</p>
                        <Button asChild>
                            <Link href="/maintenance-logs/create">Add maintenance log</Link>
                        </Button>
                    </div>
                ) : (
                    <form onSubmit={submit} className="space-y-5 rounded-xl border p-6">
                        <div className="space-y-2">
                            <label htmlFor="maintenance_log_id" className="text-sm font-medium">
                                Maintenance log
                            </label>
                            <select
                                id="maintenance_log_id"
                                className="border-input bg-background h-10 w-full rounded-md border px-3 text-sm"
                                value={form.data.maintenance_log_id}
                                onChange={(event) => form.setData('maintenance_log_id', event.target.value ? Number(event.target.value) : '')}
                                required
                            >
                                <option value="">Select a maintenance log</option>
                                {maintenanceLogs.map((log) => (
                                    <option key={log.id} value={log.id}>
                                        #{log.id} · {log.vehicle?.model || 'Vehicle'} · {log.service_date}
                                    </option>
                                ))}
                            </select>
                            {form.errors.maintenance_log_id && <p className="text-destructive text-sm">{form.errors.maintenance_log_id}</p>}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="part_name" className="text-sm font-medium">
                                Part name
                            </label>
                            <Input
                                id="part_name"
                                value={form.data.part_name}
                                onChange={(event) => form.setData('part_name', event.target.value)}
                                required
                                autoFocus
                            />
                            {form.errors.part_name && <p className="text-destructive text-sm">{form.errors.part_name}</p>}
                        </div>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="space-y-2">
                                <label htmlFor="quantity" className="text-sm font-medium">
                                    Quantity
                                </label>
                                <Input
                                    id="quantity"
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    pattern="[0-9]{1,6}"
                                    value={form.data.quantity}
                                    onChange={(event) => {
                                        const value = event.target.value;
                                        if (/^\d{0,6}$/.test(value)) form.setData('quantity', value);
                                    }}
                                    required
                                />
                                {form.errors.quantity && <p className="text-destructive text-sm">{form.errors.quantity}</p>}
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="cost" className="text-sm font-medium">
                                    Total cost
                                </label>
                                <Input
                                    id="cost"
                                    type="text"
                                    inputMode="decimal"
                                    maxLength={9}
                                    pattern="[0-9]{1,6}(\.[0-9]{1,2})?"
                                    value={form.data.cost}
                                    onChange={(event) => {
                                        const value = event.target.value;
                                        if (/^\d{0,6}(\.\d{0,2})?$/.test(value)) form.setData('cost', value);
                                    }}
                                    required
                                />
                                {form.errors.cost && <p className="text-destructive text-sm">{form.errors.cost}</p>}
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Button type="submit" disabled={form.processing}>
                                Save part
                            </Button>
                            <Button asChild type="button" variant="outline">
                                <Link href="/parts-used">Cancel</Link>
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </AppLayout>
    );
}
