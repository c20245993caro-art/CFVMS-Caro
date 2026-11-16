import { type WeeklyDay } from '@/lib/dashboard-api';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

export function WeeklyLogsBar({ data }: { data: WeeklyDay[] }) {
    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm">
            <h3 className="mb-1 text-sm font-semibold text-gray-700">Maintenance Jobs This Week</h3>
            <p className="mb-4 text-xs text-gray-400">Jobs opened per day (last 7 days)</p>

            {data.every((d) => d.count === 0) ? (
                <div className="flex h-48 items-center justify-center text-sm text-gray-400">
                    No maintenance jobs recorded this week
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                        <XAxis
                            dataKey="day"
                            tick={{ fontSize: 12, fill: '#9CA3AF' }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <YAxis
                            allowDecimals={false}
                            tick={{ fontSize: 12, fill: '#9CA3AF' }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip
                            cursor={{ fill: '#F9FAFB' }}
                            contentStyle={{ borderRadius: 8, fontSize: 12 }}
                            formatter={(value: number) => [value, 'Jobs']}
                        />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={40}>
                            {data.map((d, i) => (
                                <Cell
                                    key={i}
                                    fill={d.date === today ? '#3B82F6' : '#93C5FD'}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}
