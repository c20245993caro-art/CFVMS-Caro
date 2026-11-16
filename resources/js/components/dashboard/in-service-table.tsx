import { type InServiceRow, timeAgo } from '@/lib/dashboard-api';
import { CheckCircle2, Truck } from 'lucide-react';
import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface Props {
    rows: InServiceRow[];
    onComplete: (logId: number) => Promise<void>;
}

export function InServiceTable({ rows, onComplete }: Props) {
    const [confirmId, setConfirmId]   = useState<number | null>(null);
    const [completing, setCompleting] = useState(false);

    const confirmRow = rows.find((r) => r.log_id === confirmId);

    async function handleConfirm() {
        if (!confirmId) return;
        setCompleting(true);
        try {
            await onComplete(confirmId);
        } finally {
            setCompleting(false);
            setConfirmId(null);
        }
    }

    return (
        <>
            <div className="rounded-xl border bg-white shadow-sm">
                <div className="flex items-center justify-between border-b px-5 py-4">
                    <div>
                        <h3 className="text-sm font-semibold text-gray-700">Vehicles Currently In Service</h3>
                        <p className="text-xs text-gray-400">{rows.length} active job{rows.length !== 1 ? 's' : ''}</p>
                    </div>
                    {rows.length > 0 && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                            {rows.length} In Progress
                        </span>
                    )}
                </div>

                {rows.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 py-14 text-center">
                        <CheckCircle2 className="h-9 w-9 text-green-400" />
                        <p className="text-sm font-medium text-gray-600">No vehicles currently in service 🎉</p>
                        <p className="text-xs text-gray-400">All fleet vehicles are available</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">VIN</th>
                                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Model</th>
                                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Plate</th>
                                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Mechanic</th>
                                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Time Since</th>
                                    <th className="px-5 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {rows.map((row) => (
                                    <tr key={row.log_id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-5 py-3 font-mono text-xs text-gray-900">{row.vin}</td>
                                        <td className="px-5 py-3 text-gray-700">{row.model}</td>
                                        <td className="px-5 py-3 font-mono text-xs text-gray-700">{row.license_plate}</td>
                                        <td className="px-5 py-3 text-gray-700">{row.mechanic ?? '—'}</td>
                                        <td className="px-5 py-3">
                                            <span className="inline-flex items-center gap-1 text-amber-600">
                                                <Truck className="h-3 w-3" />
                                                {timeAgo(row.started_at)}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-right">
                                            <button
                                                onClick={() => setConfirmId(row.log_id)}
                                                className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
                                            >
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                Mark Complete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Confirm modal */}
            <Dialog open={confirmId !== null} onOpenChange={(open) => !open && setConfirmId(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Complete Maintenance Job?</DialogTitle>
                        <DialogDescription>
                            {confirmRow ? (
                                <>
                                    Mark the job on{' '}
                                    <span className="font-mono font-semibold">{confirmRow.vin}</span>{' '}
                                    ({confirmRow.model}) as complete? The vehicle will return to{' '}
                                    <span className="font-medium text-green-700">Available</span>.
                                    This cannot be undone.
                                </>
                            ) : (
                                'Mark this maintenance job as completed?'
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <button
                            onClick={() => setConfirmId(null)}
                            disabled={completing}
                            className="rounded-md border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={completing}
                            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            {completing ? 'Completing…' : 'Yes, Mark Complete'}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
