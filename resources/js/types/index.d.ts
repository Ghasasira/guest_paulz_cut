import { InertiaLinkProps } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface FlashMessages {
    success?: string;
    error?: string;
    warning?: string;
    info?: string;
}

export interface PageProps {
    auth: {
        user: User;
    };
    flash: FlashMessages;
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
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    is_active: boolean;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}

export interface Guest{
    id:number;
    name: string;
    phone:string;
    company?: string
}

export interface PreGuest{
    name: string;
    phone: string;
    company?: string
}

export interface Invitation{
    id:number;
    // guest_id: number;
    guest: Guest;
    purpose: string;
    invitee?: string;
    qr_code?:string;
    status:string;
    created_by?: number;
    checked_in_at?: string;
    visit_type:string;
    checked_out_at?: string;
    checked_in_by?:User;
}

export interface WalkinGuest{
    name: string;
    phone: string;
    company?: string
    visit_purpose: string;
    invitee?: string;
}
