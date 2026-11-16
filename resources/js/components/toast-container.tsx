import { cn } from '@/lib/utils';
import { useToasts } from '@/hooks/use-toast';
import { CheckCircle, XCircle } from 'lucide-react';

export function ToastContainer() {
    const toasts = useToasts();

    if (toasts.length === 0) return null;

    return (
        <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
            {toasts.map((t) => (
                <div
                    key={t.id}
                    className={cn(
                        'flex items-center gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg',
                        t.type === 'success'
                            ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200'
                            : 'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200',
                    )}
                >
                    {t.type === 'success' ? (
                        <CheckCircle className="h-4 w-4 shrink-0" />
                    ) : (
                        <XCircle className="h-4 w-4 shrink-0" />
                    )}
                    <span>{t.message}</span>
                </div>
            ))}
        </div>
    );
}
