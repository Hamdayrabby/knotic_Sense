import { useEffect } from 'react';
import { X } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children }) => {
    // Close on escape key
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') onClose();
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 fade-in"
                onClick={onClose}
            />

            {/* Modal content */}
            <div className="relative w-full max-w-lg bg-knotic-card border border-knotic-border rounded-xl shadow-xl overlay-in">
                {/* Header */}
                <div className="flex items-center justify-between px-6 h-14 border-b border-knotic-border">
                    <h2 className="text-[15px] font-semibold text-knotic-text">{title}</h2>
                    <button
                        onClick={onClose}
                        className="p-1.5 -mr-1.5 rounded-md text-knotic-muted hover:text-knotic-text hover:bg-knotic-subtle transition-colors"
                        aria-label="Close"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
};

export default Modal;
