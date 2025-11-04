// resources/js/Components/Toast.tsx
import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface FlashMessages {
    success?: string;
    error?: string;
    warning?: string;
    info?: string;
}

export default function Toast() {
    const { flash } = usePage<{ flash: FlashMessages }>().props;

    const showToast = (message: string, type: ToastType): void => {
        // Create toast element
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;

        // Style the toast
        Object.assign(toast.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '16px 24px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '500',
            zIndex: '9999',
            animation: 'slideIn 0.3s ease-out',
            minWidth: '300px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        });

        // Set background color based on type
        const colors: Record<ToastType, string> = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6',
        };
        toast.style.backgroundColor = colors[type];

        document.body.appendChild(toast);

        // Remove toast after 4 seconds
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 4000);
    };

    useEffect(() => {
        // Check for success message
        if (flash?.success) {
            showToast(flash.success, 'success');
        }

        // Check for error message
        if (flash?.error) {
            showToast(flash.error, 'error');
        }

        // Check for warning message
        if (flash?.warning) {
            showToast(flash.warning, 'warning');
        }

        // Check for info message
        if (flash?.info) {
            showToast(flash.info, 'info');
        }
    }, [flash]);

    return null; // This component doesn't render anything visible
}
