import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Vehicle } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';

export default function VehicleEdit({ vehicle }: { vehicle: Vehicle }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Vehicles', href: '/vehicles' },
        { title: `Edit ${vehicle.vin}`, href: `/vehicles/${vehicle.id}/edit` },
    ];

    const { data, setData, put, processing, errors } = useForm({
        vin:           vehicle.vin,
        model:         vehicle.model,
        license_plate: vehicle.license_plate,
    });

    const isValid =
        data.vin.trim().length === 17 &&
        data.model.trim().length > 0 &&
        data.license_plate.trim().length > 0;

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        put(`/vehicles/${vehicle.id}`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${vehicle.vin}`} />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-semibold">Edit Vehicle</h1>
                    <p className="text-sm text-muted-foreground">Update vehicle details</p>
                </div>

                <div className="max-w-lg rounded-xl border p-6">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        {/* VIN */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="vin">
                                VIN <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="vin"
                                value={data.vin}
                                maxLength={17}
                                onChange={(e) => setData('vin', e.target.value.toUpperCase())}
                                onBlur={(e) => setData('vin', e.target.value.trim().toUpperCase())}
                                className={errors.vin ? 'border-destructive' : ''}
                            />
                            {errors.vin && <p className="text-xs text-destructive">{errors.vin}</p>}
                            {!errors.vin && data.vin.length > 0 && data.vin.length !== 17 && (
                                <p className="text-xs text-muted-foreground">{data.vin.length}/17 characters</p>
                            )}
                        </div>

                        {/* Model */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="model">
                                Model <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="model"
                                value={data.model}
                                onChange={(e) => setData('model', e.target.value)}
                                className={errors.model ? 'border-destructive' : ''}
                            />
                            {errors.model && <p className="text-xs text-destructive">{errors.model}</p>}
                        </div>

                        {/* License Plate */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="license_plate">
                                License Plate <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="license_plate"
                                value={data.license_plate}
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
                            <Input value={vehicle.status} readOnly disabled className="cursor-not-allowed opacity-60" />
                            <p className="text-xs text-muted-foreground">
                                Status is managed by the maintenance workflow
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-2">
                            <Button type="submit" disabled={!isValid || processing}>
                                {processing ? 'Saving…' : 'Save Changes'}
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
