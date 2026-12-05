import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';

export default function Index({ serviceTypes }: { serviceTypes: any[] }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Service Types', href: '/service-types' }]}>
            <Head title="Service Types" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="border-sidebar-border/70 dark:border-sidebar-border rounded-xl border bg-white p-6 dark:bg-gray-800">
                    <h1 className="mb-4 text-2xl font-bold">Service Types</h1>
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <th className="px-4 py-2">ID</th>
                                <th className="px-4 py-2">Description</th>
                            </tr>
                        </thead>
                        <tbody>
                            {serviceTypes.map((type) => (
                                <tr key={type.id} className="border-b border-gray-100 dark:border-gray-700">
                                    <td className="px-4 py-2">{type.id}</td>
                                    <td className="px-4 py-2">{type.description}</td>
                                </tr>
                            ))}
                            {serviceTypes.length === 0 && (
                                <tr>
                                    <td colSpan={2} className="py-4 text-center text-gray-500">
                                        No service types found.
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
