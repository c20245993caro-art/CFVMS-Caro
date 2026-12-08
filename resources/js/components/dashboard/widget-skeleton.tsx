import { cn } from '@/lib/utils';

function Bone({ className }: { className?: string }) {
    return <div className={cn('animate-pulse rounded bg-gray-200', className)} />;
}

export function KpiSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-xl border bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <Bone className="h-9 w-9 rounded-lg" />
                        <Bone className="h-4 w-20" />
                    </div>
                    <Bone className="mt-4 h-8 w-16" />
                    <Bone className="mt-2 h-3 w-28" />
                </div>
            ))}
        </div>
    );
}

export function ChartSkeleton({ height = 220 }: { height?: number }) {
    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm" style={{ height: height + 64 }}>
            <Bone className="mb-4 h-5 w-36" />
            <Bone className="w-full" style={{ height }} />
        </div>
    );
}

export function TableSkeleton() {
    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm">
            <Bone className="mb-4 h-5 w-44" />
            {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 py-3 border-b last:border-0">
                    <Bone className="h-4 w-32" />
                    <Bone className="h-4 w-24" />
                    <Bone className="h-4 w-20" />
                    <Bone className="h-4 w-20" />
                    <Bone className="h-4 w-16 ml-auto" />
                </div>
            ))}
        </div>
    );
}

export function ListSkeleton() {
    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm">
            <Bone className="mb-4 h-5 w-36" />
            {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="mb-3 flex items-center gap-3">
                    <Bone className="h-4 w-24" />
                    <Bone className="h-3 flex-1" />
                    <Bone className="h-4 w-6" />
                </div>
            ))}
        </div>
    );
}

export function TimelineSkeleton() {
    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm">
            <Bone className="mb-4 h-5 w-36" />
            {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="mb-4 flex items-start gap-3">
                    <Bone className="mt-1 h-3 w-3 shrink-0 rounded-full" />
                    <div className="flex-1">
                        <Bone className="h-3.5 w-3/4" />
                        <Bone className="mt-1.5 h-3 w-20" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function CostSkeleton() {
    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm">
            <Bone className="mb-4 h-5 w-36" />
            {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="mb-3 flex items-center justify-between">
                    <Bone className="h-4 w-24" />
                    <Bone className="h-5 w-20" />
                </div>
            ))}
        </div>
    );
}
