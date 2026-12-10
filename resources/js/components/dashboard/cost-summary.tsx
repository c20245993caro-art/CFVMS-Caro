import { type CostData } from '@/lib/dashboard-api';
import { DollarSign } from 'lucide-react';

function fmt(n: number) {
    return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function CostSummary({ data }: { data: CostData }) {
    const rows = [
        {
            label: 'Service Type Cost',
            value: data.service_type_cost,
            bar: data.total_cost > 0 ? data.service_type_cost / data.total_cost : 0,
            color: 'bg-orange-400',
        },
        { label: 'Parts Cost', value: data.parts_cost, bar: data.total_cost > 0 ? data.parts_cost / data.total_cost : 0, color: 'bg-blue-400' },
        { label: 'Labor Cost', value: data.labor_cost, bar: data.total_cost > 0 ? data.labor_cost / data.total_cost : 0, color: 'bg-violet-400' },
    ];

    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
                <div className="rounded-lg bg-green-50 p-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                </div>
                <div>
                    <h3 className="text-sm font-semibold text-gray-700">Cost Summary</h3>
                    <p className="text-xs text-gray-400">{data.month}</p>
                </div>
            </div>

            <div className="mb-5 flex flex-col gap-3">
                {rows.map((r) => (
                    <div key={r.label}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                            <span className="text-gray-500">{r.label}</span>
                            <span className="font-semibold text-gray-800 tabular-nums">{fmt(r.value)}</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-gray-100">
                            <div className={`h-1.5 rounded-full ${r.color} transition-all duration-500`} style={{ width: `${r.bar * 100}%` }} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
                <span className="text-sm font-medium text-gray-600">Total This Month</span>
                <span className="text-lg font-bold text-gray-900 tabular-nums">{fmt(data.total_cost)}</span>
            </div>
        </div>
    );
}
