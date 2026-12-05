import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

type PaginatedItems<T> = T[] | { data: T[] };

export default function Index({ partsUsed }: { partsUsed: PaginatedItems<any> }) {
    const items = Array.isArray(partsUsed) ? partsUsed : partsUsed.data;

    return (
        <AppLayout breadcrumbs={[{ title: 'Parts Used', href: '/parts-used' }]}>
            <Head title="Parts Used" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:gap-8 md:p-8">
                <div>
                    <p className="text-primary text-sm font-medium">Fleet operations</p>
                    <div className="flex items-center justify-between gap-4">
                        <h1 className="text-3xl font-semibold tracking-tight">Parts Used</h1>
                        <Button asChild>
                            <Link href="/parts-used/create">Add part used</Link>
                        </Button>
                    </div>
                </div>
                <Card className="border-border/70 shadow-none">
                    <CardHeader className="border-b">
                        <CardTitle className="text-lg">Recorded parts</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {items.length === 0 ? (
                            <p className="text-muted-foreground p-6 text-sm">No parts found.</p>
                        ) : (
                            <div className="divide-y">
                                {items.map((part) => (
                                    <div key={part.id} className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <p className="font-medium">{part.part_name}</p>
                                            <p className="text-muted-foreground text-sm">
                                                Quantity {part.quantity} · Maintenance log #{part.maintenance_log_id}
                                            </p>
                                        </div>
                                        <span className="text-sm font-medium">₱{part.cost}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
