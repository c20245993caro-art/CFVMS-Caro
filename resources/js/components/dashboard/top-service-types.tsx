import { type TopService } from '@/lib/dashboard-api';

export function TopServiceTypes({ data }: { data: TopService[] }) {
    const max = Math.max(...data.map((s) => s.count), 1);

    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm">
            <h3 className="mb-1 text-sm font-semibold text-gray-700">Top Service Types</h3>
            <p className="mb-5 text-xs text-gray-400">By number of jobs performed</p>

            {data.length === 0 ? (
                <div className="flex h-32 items-center justify-center text-sm text-gray-400">
                    No service data yet
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {data.map((s, i) => (
                        <div key={i} className="flex items-center gap-3">
                            <span className="w-32 shrink-0 truncate text-xs text-gray-600" title={s.name}>
                                {s.name}
                            </span>
                            <div className="relative h-2 flex-1 rounded-full bg-gray-100">
                                <div
                                    className="absolute inset-y-0 left-0 rounded-full bg-blue-500 transition-all duration-500"
                                    style={{ width: `${(s.count / max) * 100}%` }}
                                />
                            </div>
                            <span className="w-6 text-right text-xs font-semibold tabular-nums text-gray-700">
                                {s.count}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
