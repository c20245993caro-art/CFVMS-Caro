import { type KpiData } from '@/lib/dashboard-api';
import { cn } from '@/lib/utils';
import { ClipboardList, Truck, TruckIcon, Wrench } from 'lucide-react';

interface CardDef {
    key: keyof Omit<KpiData, 'vs_last_week'>;
    label: string;
    icon: React.ElementType;
    iconBg: string;
    iconColor: string;
}

const CARDS: CardDef[] = [
    { key: 'total_vehicles', label: 'Total Vehicles',         icon: Truck,         iconBg: 'bg-blue-50',  iconColor: 'text-blue-600'  },
    { key: 'available',      label: 'Available',              icon: TruckIcon,     iconBg: 'bg-green-50', iconColor: 'text-green-600' },
    { key: 'in_service',     label: 'In Service',             icon: Wrench,        iconBg: 'bg-amber-50', iconColor: 'text-amber-600' },
    { key: 'open_logs',      label: 'Open Maintenance Logs',  icon: ClipboardList, iconBg: 'bg-blue-50',  iconColor: 'text-blue-600'  },
];

export function KpiCards({ data }: { data: KpiData }) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {CARDS.map(({ key, label, icon: Icon, iconBg, iconColor }) => {
                const value = data[key] as number;
                const delta =
                    key === 'total_vehicles' ? data.vs_last_week.total_vehicles
                    : key === 'open_logs'    ? data.vs_last_week.open_logs
                    : null;

                return (
                    <div key={key} className="rounded-xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
                        <div className="flex items-start justify-between">
                            <div className={cn('rounded-lg p-2', iconBg)}>
                                <Icon className={cn('h-5 w-5', iconColor)} />
                            </div>
                            {delta !== null && (
                                <span
                                    className={cn(
                                        'rounded-full px-2 py-0.5 text-xs font-medium',
                                        delta >= 0
                                            ? 'bg-green-50 text-green-700'
                                            : 'bg-red-50 text-red-700',
                                    )}
                                >
                                    {delta >= 0 ? '+' : ''}{delta} vs last week
                                </span>
                            )}
                        </div>
                        <p className="mt-4 text-3xl font-bold tabular-nums text-gray-900">{value}</p>
                        <p className="mt-1 text-sm text-gray-500">{label}</p>
                    </div>
                );
            })}
        </div>
    );
}
