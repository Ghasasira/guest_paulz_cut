import { AppContent } from '@/components/app-content';
import { AppHeaderSecurity } from '@/components/app-header-security';
import { AppShell } from '@/components/app-shell';
import Toast from '@/components/toast';
import { type BreadcrumbItem } from '@/types';
import type { PropsWithChildren } from 'react';

export default function SecurityLayout({
    children,
}: PropsWithChildren<{ breadcrumbs?: BreadcrumbItem[] }>) {
    return (
        <AppShell>
            <AppHeaderSecurity />
             <Toast />
            <AppContent>{children}</AppContent>
        </AppShell>
    );
}
