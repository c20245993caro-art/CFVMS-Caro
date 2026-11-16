import { useEffect, useState } from 'react';

export type ToastType = 'success' | 'error';

export interface Toast {
    id: number;
    message: string;
    type: ToastType;
}

let counter = 0;
const listeners: Array<(toasts: Toast[]) => void> = [];
let toasts: Toast[] = [];

function dispatch(toast: Toast) {
    toasts = [...toasts, toast];
    listeners.forEach((l) => l(toasts));
    setTimeout(() => {
        toasts = toasts.filter((t) => t.id !== toast.id);
        listeners.forEach((l) => l(toasts));
    }, 4000);
}

export function toast(message: string, type: ToastType = 'success') {
    dispatch({ id: ++counter, message, type });
}

export function useToasts() {
    const [state, setState] = useState<Toast[]>(toasts);

    useEffect(() => {
        listeners.push(setState);
        return () => {
            const idx = listeners.indexOf(setState);
            if (idx > -1) listeners.splice(idx, 1);
        };
    }, []);

    return state;
}
