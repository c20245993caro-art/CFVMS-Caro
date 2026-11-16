import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    flash?: { success?: string; error?: string };
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

// ── Domain types ─────────────────────────────────────────────────────────────

export interface Vehicle {
    id: number;
    vin: string;
    model: string;
    license_plate: string;
    status: 'Available' | 'In Service';
    created_at: string;
    updated_at: string;
    maintenance_logs_count?: number;
    open_logs_count?: number;
}

export interface Mechanic {
    id: number;
    name: string;
    phone: string;
}

export interface ServiceType {
    id: number;
    description: string;
}

export interface PartUsed {
    id: number;
    maintenance_log_id: number;
    part_name: string;
}

export interface MaintenanceLog {
    id: number;
    vehicle_id: number;
    mechanic_id: number;
    service_type_id: number;
    service_date: string;
    parts_cost: string | number;
    labor_cost: string | number;
    total_service_cost: string | number;
    status: 'in_progress' | 'completed';
    created_at: string;
    updated_at: string;
    vehicle?: Vehicle;
    mechanic?: Mechanic;
    service_type?: ServiceType;
    parts_used?: PartUsed[];
}
