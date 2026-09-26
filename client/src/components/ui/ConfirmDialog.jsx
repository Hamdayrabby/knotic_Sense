import { AlertTriangle, Loader2 } from 'lucide-react';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Delete', isLoading = false }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/50 fade-in" onClick={onClose} />

            {/* Dialog */}
            <div className="relative w-full max-w-sm bg-knotic-card border border-knotic-border rounded-xl shadow-xl overlay-in p-6">
                <div className="flex items-start gap-3.5 mb-5">
                    <span className="w-9 h-9 rounded-lg bg-knotic-error/[0.08] flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-4.5 h-4.5 text-knotic-error" strokeWidth={1.75} />
                    </span>
                    <div>
                        <h3 className="text-[15px] font-semibold text-knotic-text mb-1">{title}</h3>
                        <p className="text-sm text-knotic-muted leading-relaxed">{message}</p>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-2">
                    <button onClick={onClose} disabled={isLoading} className="btn-secondary btn-sm !h-9 !px-4">
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={isLoading}
                        className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-md bg-knotic-error text-white text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                Deleting...
                            </>
                        ) : (
                            confirmText
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;
