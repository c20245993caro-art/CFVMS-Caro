import { toast } from '@/hooks/use-toast';
import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import type { SharedData } from '@/types';

export function FlashToaster() {
    const { flash } = usePage<SharedData>().props;

    useEffect(() => {
        if (flash?.success) toast(flash.success, 'success');
        if (flash?.error)   toast(flash.error,   'error');
    }, [flash]);

    return null;
}
