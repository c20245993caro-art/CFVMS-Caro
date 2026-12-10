import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type ServiceType = {
    id: number;
    description: string;
    price: string;
};

export default function Edit({ serviceType }: { serviceType: ServiceType }) {
    const form = useForm({
        description: serviceType.description,
        price: serviceType.price,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.put(`/service-types/${serviceType.id}`);
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Service Types', href: '/service-types' },
                { title: 'Edit service type', href: `/service-types/${serviceType.id}/edit` },
            ]}
        >
            <Head title="Edit service type" />
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 md:p-8">
                <div>
                    <p className="text-primary text-sm font-medium">Fleet operations</p>
                    <h1 className="text-3xl font-semibold tracking-tight">Edit service type</h1>
                </div>
                <form onSubmit={submit} className="space-y-5 rounded-xl border p-6">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="space-y-2">
                            <label htmlFor="description" className="text-sm font-medium">
                                Service type
                            </label>
                            <Input
                                id="description"
                                value={form.data.description}
                                onChange={(event) => form.setData('description', event.target.value)}
                                required
                                autoFocus
                            />
                            {form.errors.description && <p className="text-destructive text-sm">{form.errors.description}</p>}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="price" className="text-sm font-medium">
                                Price (₱)
                            </label>
                            <Input
                                id="price"
                                type="text"
                                inputMode="decimal"
                                maxLength={9}
                                pattern="[0-9]{1,6}(\.[0-9]{1,2})?"
                                value={form.data.price}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    if (/^\d{0,6}(\.\d{0,2})?$/.test(value)) form.setData('price', value);
                                }}
                                required
                            />
                            {form.errors.price && <p className="text-destructive text-sm">{form.errors.price}</p>}
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <Button type="submit" disabled={form.processing}>
                            Save changes
                        </Button>
                        <Button asChild type="button" variant="outline">
                            <Link href="/service-types">Cancel</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
