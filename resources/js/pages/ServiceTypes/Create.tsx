import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export default function Create() {
    const form = useForm({ description: '' });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/service-types');
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Service Types', href: '/service-types' },
                { title: 'Add service type', href: '/service-types/create' },
            ]}
        >
            <Head title="Add service type" />
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 md:p-8">
                <div>
                    <p className="text-primary text-sm font-medium">Fleet operations</p>
                    <h1 className="text-3xl font-semibold tracking-tight">Add service type</h1>
                </div>
                <form onSubmit={submit} className="space-y-5 rounded-xl border p-6">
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
                    <div className="flex gap-3">
                        <Button type="submit" disabled={form.processing}>
                            Save service type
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
