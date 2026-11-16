import { type ActivityEvent, timeAgo } from '@/lib/dashboard-api';
import { CheckCircle2, Wrench } from 'lucide-react';

export function RecentActivity({ events }: { events: ActivityEvent[] }) {
    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm">
            <h3 className="mb-1 text-sm font-semibold text-gray-700">Recent Activity</h3>
            <p className="mb-5 text-xs text-gray-400">Last 10 maintenance events</p>

            {events.length === 0 ? (
                <div className="flex h-32 items-center justify-center text-sm text-gray-400">
                    No activity recorded yet
                </div>
            ) : (
                <ol className="relative flex flex-col gap-0">
                    {events.map((e, i) => (
                        <li key={i} className="flex items-start gap-3 pb-5 last:pb-0">
                            {/* Timeline line */}
                            <div className="relative flex flex-col items-center">
                                <span
                                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                                        e.type === 'completed'
                                            ? 'bg-green-100 text-green-600'
                                            : 'bg-amber-100 text-amber-600'
                                    }`}
                                >
                                    {e.type === 'completed' ? (
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                    ) : (
                                        <Wrench className="h-3.5 w-3.5" />
                                    )}
                                </span>
                                {i < events.length - 1 && (
                                    <div className="mt-1 h-full w-px bg-gray-100" style={{ minHeight: 16 }} />
                                )}
                            </div>

                            <div className="flex-1 pt-0.5">
                                <p className="text-sm text-gray-700">{e.message}</p>
                                <p className="mt-0.5 text-xs text-gray-400">{timeAgo(e.time)}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
}
