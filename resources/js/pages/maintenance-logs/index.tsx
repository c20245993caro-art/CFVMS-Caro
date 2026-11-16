import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type MaintenanceLog } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, ClipboardX } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Maintenance Logs', href: '/maintenance-logs' },
];

export default function MaintenanceLogsIndex({ logs }: { logs: MaintenanceLog[] }) {
    const [confirmId, setConfirmId] = useState<number | null>(null);
    const [completing, setCompleting] = useState(false);

    const confirmLog = logs.find((l) => l.id === confirmId);

    function handleComplete() {
        if (!confirmId) return;
        setCompleting(true);
        router.put(
            `/maintenance-logs/${confirmId}`,
            { is_completed: true },
            {
                onFinish: () => {
                    setCompleting(false);
                    setConfirmId(null);
                },
            },
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Maintenance Logs" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">Maintenance Logs</h1>
                        <p className="text-sm text-muted-foreground">Track all vehicle service jobs</p>
                    </div>
                    <Button asChild>
                        <Link href="/maintenance-logs/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Open Maintenance
                        </Link>
                    </Button>
                </div>

                {/* Table */}
                {logs.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-16 text-center">
                        <ClipboardX className="h-8 w-8 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">No maintenance logs yet.</p>
                        <Button size="sm" asChild className="mt-2">
                            <Link href="/maintenance-logs/create">Open first job</Link>
                        </Button>
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-xl border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50">
                                <tr>
                                    <th className="px-4 py-3 text-left font-medium">Vehicle</th>
                                    <th className="px-4 py-3 text-left font-medium">Mechanic</th>
                                    <th className="px-4 py-3 text-left font-medium">Service Type</th>
                                    <th className="px-4 py-3 text-left font-medium">Date</th>
                                    <th className="px-4 py-3 text-right font-medium">Total Cost</th>
                                    <th className="px-4 py-3 text-left font-medium">Status</th>
                                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-muted/30 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="font-mono text-xs">{log.vehicle?.vin}</div>
                                            <div className="text-xs text-muted-foreground">{log.vehicle?.model}</div>
                                        </td>
                                        <td className="px-4 py-3">{log.mechanic?.name ?? '—'}</td>
                                        <td className="px-4 py-3">{log.service_type?.description ?? '—'}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {new Date(log.service_date).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3 text-right tabular-nums">
                                            ${Number(log.total_service_cost).toFixed(2)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <LogStatusBadge status={log.status} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-2">
                                                {log.status === 'in_progress' && (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => setConfirmId(log.id)}
                                                    >
                                                        Mark Complete
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Confirmation Modal */}
            <Dialog open={confirmId !== null} onOpenChange={(open) => !open && setConfirmId(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Complete Maintenance Job?</DialogTitle>
                        <DialogDescription>
                            {confirmLog ? (
                                <>
                                    This will mark the job on{' '}
                                    <span className="font-mono font-medium">{confirmLog.vehicle?.vin}</span> (
                                    {confirmLog.vehicle?.model}) as completed and set the vehicle status back to{' '}
                                    <span className="font-medium text-green-700 dark:text-green-400">Available</span>.
                                    This action cannot be undone.
                                </>
                            ) : (
                                'Mark this job as completed?'
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfirmId(null)} disabled={completing}>
                            Cancel
                        </Button>
                        <Button onClick={handleComplete} disabled={completing}>
                            {completing ? 'Completing…' : 'Yes, Mark Complete'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

function LogStatusBadge({ status }: { status: MaintenanceLog['status'] }) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                status === 'in_progress'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
                    : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
            }`}
        >
            {status === 'in_progress' ? 'In Progress' : 'Completed'}
        </span>
    );
}
