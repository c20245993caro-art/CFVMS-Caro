import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export default function Create() {
    const form = useForm({ name: '', phone: '' });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/mechanics');
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Mechanics', href: '/mechanics' },
                { title: 'Add mechanic', href: '/mechanics/create' },
            ]}
        >
            <Head title="Add mechanic" />
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 md:p-8">
                <div>
                    <p className="text-primary text-sm font-medium">Fleet operations</p>
                    <h1 className="text-3xl font-semibold tracking-tight">Add mechanic</h1>
                </div>
                <form onSubmit={submit} className="space-y-5 rounded-xl border p-6">
                    <div className="space-y-2">
                        <label htmlFor="name" className="text-sm font-medium">
                            Name
                        </label>
                        <Input
                            id="name"
                            value={form.data.name}
                            onChange={(event) => {
                                const value = event.target.value;
                                if (!/\p{N}/u.test(value)) form.setData('name', value);
                            }}
                            required
                            autoFocus
                        />
                        {form.errors.name && <p className="text-destructive text-sm">{form.errors.name}</p>}
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="phone" className="text-sm font-medium">
                            Phone
                        </label>
                        <Input
                            id="phone"
                            type="tel"
                            value={form.data.phone}
                            onChange={(event) => {
                                const value = event.target.value;
                                if ((value.match(/[0-9]/g) || []).length <= 11) {
                                    form.setData('phone', value);
                                }
                            }}
                            required
                        />
                        {form.errors.phone && <p className="text-destructive text-sm">{form.errors.phone}</p>}
                    </div>
                    <div className="flex gap-3">
                        <Button type="submit" disabled={form.processing}>
                            Save mechanic
                        </Button>
                        <Button asChild type="button" variant="outline">
                            <Link href="/mechanics">Cancel</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
