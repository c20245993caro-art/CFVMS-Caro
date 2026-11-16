import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Mechanic, type ServiceType, type Vehicle } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Maintenance Logs', href: '/maintenance-logs' },
    { title: 'Open Maintenance', href: '/maintenance-logs/create' },
];

interface Props {
    vehicles: Vehicle[];
    mechanics: Mechanic[];
    serviceTypes: ServiceType[];
}

export default function MaintenanceLogCreate({ vehicles, mechanics, serviceTypes }: Props) {
    const today = new Date().toISOString().split('T')[0];

    const { data, setData, post, processing, errors } = useForm({
        vehicle_id:      '',
        mechanic_id:     '',
        service_type_id: '',
        service_date:    today,
        parts_cost:      '0',
        labor_cost:      '0',
    });

    const totalCost =
        (parseFloat(data.parts_cost) || 0) + (parseFloat(data.labor_cost) || 0);

    const isValid =
        data.vehicle_id !== '' &&
        data.mechanic_id !== '' &&
        data.service_type_id !== '' &&
        data.service_date !== '' &&
        parseFloat(data.parts_cost) >= 0 &&
        parseFloat(data.labor_cost) >= 0;

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post('/maintenance-logs');
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Open Maintenance" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-semibold">Open Maintenance Job</h1>
                    <p className="text-sm text-muted-foreground">
                        Select a vehicle and fill in the service details. The vehicle will be marked{' '}
                        <span className="font-medium text-amber-600">In Service</span> on submit.
                    </p>
                </div>

                <div className="max-w-lg rounded-xl border p-6">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        {/* Vehicle */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="vehicle_id">
                                Vehicle <span className="text-destructive">*</span>
                            </Label>
                            {vehicles.length === 0 ? (
                                <div className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                                    No available vehicles.{' '}
                                    <Link href="/vehicles/create" className="underline">
                                        Add one first.
                                    </Link>
                                </div>
                            ) : (
                                <Select
                                    value={data.vehicle_id}
                                    onValueChange={(v) => setData('vehicle_id', v)}
                                >
                                    <SelectTrigger id="vehicle_id" className={errors.vehicle_id ? 'border-destructive' : ''}>
                                        <SelectValue placeholder="Select an available vehicle…" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {vehicles.map((v) => (
                                            <SelectItem key={v.id} value={String(v.id)}>
                                                {v.vin} — {v.model} ({v.license_plate})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                            {errors.vehicle_id && (
                                <p className="text-xs text-destructive">{errors.vehicle_id}</p>
                            )}
                        </div>

                        {/* Mechanic */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="mechanic_id">
                                Mechanic <span className="text-destructive">*</span>
                            </Label>
                            <Select
                                value={data.mechanic_id}
                                onValueChange={(v) => setData('mechanic_id', v)}
                            >
                                <SelectTrigger id="mechanic_id" className={errors.mechanic_id ? 'border-destructive' : ''}>
                                    <SelectValue placeholder="Select a mechanic…" />
                                </SelectTrigger>
                                <SelectContent>
                                    {mechanics.map((m) => (
                                        <SelectItem key={m.id} value={String(m.id)}>
                                            {m.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.mechanic_id && (
                                <p className="text-xs text-destructive">{errors.mechanic_id}</p>
                            )}
                        </div>

                        {/* Service Type */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="service_type_id">
                                Service Type <span className="text-destructive">*</span>
                            </Label>
                            <Select
                                value={data.service_type_id}
                                onValueChange={(v) => setData('service_type_id', v)}
                            >
                                <SelectTrigger id="service_type_id" className={errors.service_type_id ? 'border-destructive' : ''}>
                                    <SelectValue placeholder="Select service type…" />
                                </SelectTrigger>
                                <SelectContent>
                                    {serviceTypes.map((s) => (
                                        <SelectItem key={s.id} value={String(s.id)}>
                                            {s.description}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.service_type_id && (
                                <p className="text-xs text-destructive">{errors.service_type_id}</p>
                            )}
                        </div>

                        {/* Service Date */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="service_date">
                                Service Date <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="service_date"
                                type="date"
                                value={data.service_date}
                                onChange={(e) => setData('service_date', e.target.value)}
                                className={errors.service_date ? 'border-destructive' : ''}
                            />
                            {errors.service_date && (
                                <p className="text-xs text-destructive">{errors.service_date}</p>
                            )}
                        </div>

                        {/* Costs */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="parts_cost">Parts Cost ($)</Label>
                                <Input
                                    id="parts_cost"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={data.parts_cost}
                                    onChange={(e) => setData('parts_cost', e.target.value)}
                                    className={errors.parts_cost ? 'border-destructive' : ''}
                                />
                                {errors.parts_cost && (
                                    <p className="text-xs text-destructive">{errors.parts_cost}</p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="labor_cost">Labor Cost ($)</Label>
                                <Input
                                    id="labor_cost"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={data.labor_cost}
                                    onChange={(e) => setData('labor_cost', e.target.value)}
                                    className={errors.labor_cost ? 'border-destructive' : ''}
                                />
                                {errors.labor_cost && (
                                    <p className="text-xs text-destructive">{errors.labor_cost}</p>
                                )}
                            </div>
                        </div>

                        {/* Live total preview */}
                        <div className="flex items-center justify-between rounded-lg bg-muted px-4 py-3">
                            <span className="text-sm font-medium">Total Service Cost</span>
                            <span className="text-lg font-semibold tabular-nums">
                                ${totalCost.toFixed(2)}
                            </span>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-2">
                            <Button type="submit" disabled={!isValid || processing || vehicles.length === 0}>
                                {processing ? 'Opening…' : 'Open Maintenance Job'}
                            </Button>
                            <Button type="button" variant="outline" asChild>
                                <Link href="/maintenance-logs">Cancel</Link>
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
