import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';

export default function Index({ partsUsed }: { partsUsed: any[] }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Parts Used', href: '/parts-used' }]}>
            <Head title="Parts Used" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="border-sidebar-border/70 dark:border-sidebar-border rounded-xl border bg-white p-6 dark:bg-gray-800">
                    <h1 className="mb-4 text-2xl font-bold">Parts Used</h1>
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <th className="px-4 py-2">ID</th>
                                <th className="px-4 py-2">Log ID</th>
                                <th className="px-4 py-2">Part Name</th>
                                <th className="px-4 py-2">Quantity</th>
                                <th className="px-4 py-2">Cost</th>
                            </tr>
                        </thead>
                        <tbody>
                            {partsUsed.map((part) => (
                                <tr key={part.id} className="border-b border-gray-100 dark:border-gray-700">
                                    <td className="px-4 py-2">{part.id}</td>
                                    <td className="px-4 py-2">#{part.maintenance_log_id}</td>
                                    <td className="px-4 py-2">{part.part_name}</td>
                                    <td className="px-4 py-2">{part.quantity}</td>
                                    <td className="px-4 py-2">₱{part.cost}</td>
                                </tr>
                            ))}
                            {partsUsed.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-4 text-center text-gray-500">
                                        No parts found.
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
