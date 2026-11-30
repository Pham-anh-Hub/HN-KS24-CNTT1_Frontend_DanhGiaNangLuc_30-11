import { useEffect } from 'react';

export function ToastSuccess({ message, onClose }) {
    useEffect(() => {
        if (!message || !onClose) return;
        const timer = setTimeout(() => {
            onClose();
        }, 2000);
        return () => clearTimeout(timer);
    }, [message, onClose]);

    if (!message) return null;

    return (
        <div className="toast-success" data-testid="toast" role="status">
            {message}
        </div>
    );
}
