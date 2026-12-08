import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Vehicles', href: '/vehicles' },
    { title: 'Add Vehicle', href: '/vehicles/create' },
];

export default function VehicleCreate() {
    const { data, setData, post, processing, errors } = useForm({
        vehicle_vin: '',
        vehicle_model: '',
        license_plate: '',
    });

    const isValid =
        data.vehicle_vin.trim().length === 17 &&
        data.vehicle_model.trim().length > 0 &&
        data.license_plate.trim().length > 0;

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post('/vehicles');
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add Vehicle" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-semibold">Add Vehicle</h1>
                    <p className="text-sm text-muted-foreground">Register a new vehicle in the fleet</p>
                </div>

                <div className="max-w-lg rounded-xl border p-6">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        {/* VIN */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="vehicle_vin">
                                VIN <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="vehicle_vin"
                                value={data.vehicle_vin}
                                maxLength={17}
                                placeholder="17-character VIN"
                                onChange={(e) => setData('vehicle_vin', e.target.value.toUpperCase())}
                                onBlur={(e) => setData('vehicle_vin', e.target.value.trim().toUpperCase())}
                                className={errors.vehicle_vin ? 'border-destructive' : ''}
                            />
                            {errors.vehicle_vin && (
                                <p className="text-xs text-destructive">{errors.vehicle_vin}</p>
                            )}
                            {!errors.vehicle_vin && data.vehicle_vin.length > 0 && data.vehicle_vin.length !== 17 && (
                                <p className="text-xs text-muted-foreground">
                                    {data.vehicle_vin.length}/17 characters
                                </p>
                            )}
                        </div>

                        {/* Model */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="vehicle_model">
                                Model <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="vehicle_model"
                                value={data.vehicle_model}
                                placeholder="e.g. Toyota Corolla 2020"
                                onChange={(e) => setData('vehicle_model', e.target.value)}
                                className={errors.vehicle_model ? 'border-destructive' : ''}
                            />
                            {errors.vehicle_model && (
                                <p className="text-xs text-destructive">{errors.vehicle_model}</p>
                            )}
                        </div>

                        {/* License Plate */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="license_plate">
                                License Plate <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="license_plate"
                                value={data.license_plate}
                                placeholder="e.g. ABC1234"
                                onChange={(e) => setData('license_plate', e.target.value.toUpperCase())}
                                onBlur={(e) => setData('license_plate', e.target.value.trim().toUpperCase())}
                                className={errors.license_plate ? 'border-destructive' : ''}
                            />
                            {errors.license_plate && (
                                <p className="text-xs text-destructive">{errors.license_plate}</p>
                            )}
                        </div>

                        {/* Status (read-only) */}
                        <div className="flex flex-col gap-1.5">
                            <Label>Status</Label>
                            <Input value="Available" readOnly disabled className="cursor-not-allowed opacity-60" />
                            <p className="text-xs text-muted-foreground">New vehicles start as Available</p>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-2">
                            <Button type="submit" disabled={!isValid || processing}>
                                {processing ? 'Saving…' : 'Create Vehicle'}
                            </Button>
                            <Button type="button" variant="outline" asChild>
                                <Link href="/vehicles">Cancel</Link>
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
