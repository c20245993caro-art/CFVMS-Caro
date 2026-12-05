import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';

export default function Index({ maintenanceLogs }: { maintenanceLogs: any[] }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Maintenance Logs', href: '/maintenance-logs' }]}>
            <Head title="Maintenance Logs" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="border-sidebar-border/70 dark:border-sidebar-border overflow-x-auto rounded-xl border bg-white p-6 dark:bg-gray-800">
                    <h1 className="mb-4 text-2xl font-bold">Maintenance Logs</h1>
                    <table className="w-full border-collapse text-left whitespace-nowrap">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <th className="px-4 py-2">ID</th>
                                <th className="px-4 py-2">Vehicle (VIN)</th>
                                <th className="px-4 py-2">Mechanic</th>
                                <th className="px-4 py-2">Service Type</th>
                                <th className="px-4 py-2">Date</th>
                                <th className="px-4 py-2">Labor Cost</th>
                                <th className="px-4 py-2">Total Cost</th>
                            </tr>
                        </thead>
                        <tbody>
                            {maintenanceLogs.map((log) => (
                                <tr key={log.id} className="border-b border-gray-100 dark:border-gray-700">
                                    <td className="px-4 py-2">{log.id}</td>
                                    <td className="px-4 py-2">{log.vehicle?.vin}</td>
                                    <td className="px-4 py-2">{log.mechanic?.name}</td>
                                    <td className="px-4 py-2">{log.service_type?.description}</td>
                                    <td className="px-4 py-2">{log.service_date}</td>
                                    <td className="px-4 py-2">₱{log.labor_cost}</td>
                                    <td className="px-4 py-2 font-bold">₱{log.total_service_cost}</td>
                                </tr>
                            ))}
                            {maintenanceLogs.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="py-4 text-center text-gray-500">
                                        No maintenance logs found.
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
