import { type FleetStatusData } from '@/lib/dashboard-api';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

export function FleetStatusDonut({ data }: { data: FleetStatusData }) {
    if (data.total === 0) {
        return (
            <div className="rounded-xl border bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold text-gray-700">Fleet Status</h3>
                <div className="flex h-48 items-center justify-center text-sm text-gray-400">
                    No vehicles registered
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm">
            <h3 className="mb-2 text-sm font-semibold text-gray-700">Fleet Status</h3>
            <p className="mb-4 text-xs text-gray-400">Total fleet: {data.total} vehicles</p>

            <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                    <Pie
                        data={data.slices}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                        label={false}
                    >
                        {data.slices.map((s, i) => (
                            <Cell key={i} fill={s.color} />
                        ))}
                    </Pie>
                    <Tooltip
                        formatter={(value: number, name: string) => [`${value} vehicles`, name]}
                        contentStyle={{ borderRadius: 8, fontSize: 12 }}
                    />
                    <Legend
                        iconType="circle"
                        iconSize={8}
                        formatter={(value) => <span style={{ fontSize: 12, color: '#6B7280' }}>{value}</span>}
                    />
                </PieChart>
            </ResponsiveContainer>

            {/* Centre label overlay */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                {/* Recharts handles layout; centre text is inside SVG via label prop if needed */}
            </div>
        </div>
    );
}
