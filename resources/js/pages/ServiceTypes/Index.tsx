import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

type PaginatedItems<T> = T[] | { data: T[] };

export default function Index({ serviceTypes }: { serviceTypes: PaginatedItems<any> }) {
    const items = Array.isArray(serviceTypes) ? serviceTypes : serviceTypes.data;

    return (
        <AppLayout breadcrumbs={[{ title: 'Service Types', href: '/service-types' }]}>
            <Head title="Service Types" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:gap-8 md:p-8">
                <div>
                    <p className="text-primary text-sm font-medium">Fleet operations</p>
                    <div className="flex items-center justify-between gap-4">
                        <h1 className="text-3xl font-semibold tracking-tight">Service Types</h1>
                        <Button asChild>
                            <Link href="/service-types/create">Add service type</Link>
                        </Button>
                    </div>
                </div>
                <Card className="border-border/70 shadow-none">
                    <CardHeader className="border-b">
                        <CardTitle className="text-lg">Available service types</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {items.length === 0 ? (
                            <p className="text-muted-foreground p-6 text-sm">No service types found.</p>
                        ) : (
                            <div className="divide-y">
                                {items.map((type) => (
                                    <div key={type.id} className="flex items-center justify-between px-6 py-4">
                                        <span className="font-medium">{type.description}</span>
                                        <span className="text-muted-foreground text-sm">#{type.id}</span>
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
