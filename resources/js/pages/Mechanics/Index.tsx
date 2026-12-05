import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

type PaginatedItems<T> = T[] | { data: T[] };

export default function Index({ mechanics }: { mechanics: PaginatedItems<any> }) {
    const items = Array.isArray(mechanics) ? mechanics : mechanics.data;

    return (
        <AppLayout breadcrumbs={[{ title: 'Mechanics', href: '/mechanics' }]}>
            <Head title="Mechanics" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:gap-8 md:p-8">
                <div>
                    <p className="text-primary text-sm font-medium">Fleet operations</p>
                    <div className="flex items-center justify-between gap-4">
                        <h1 className="text-3xl font-semibold tracking-tight">Mechanics</h1>
                        <Button asChild>
                            <Link href="/mechanics/create">Add mechanic</Link>
                        </Button>
                    </div>
                </div>
                <div className="overflow-x-auto rounded-xl border bg-white p-6">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b">
                                <th className="px-4 py-2">ID</th>
                                <th className="px-4 py-2">Name</th>
                                <th className="px-4 py-2">Phone</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((mechanic) => (
                                <tr key={mechanic.id} className="border-b">
                                    <td className="px-4 py-2">{mechanic.id}</td>
                                    <td className="px-4 py-2">{mechanic.name}</td>
                                    <td className="px-4 py-2">{mechanic.phone}</td>
                                </tr>
                            ))}
                            {items.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="py-4 text-center text-gray-500">
                                        No mechanics found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
