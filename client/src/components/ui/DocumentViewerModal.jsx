import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check, Download } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

const DocumentViewerModal = ({ isOpen, onClose, title, content }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if (!content) return;
        navigator.clipboard.writeText(content);
        setCopied(true);
        toast.success('Copied to clipboard');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        if (!content) return;
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title.replace(/\s+/g, '_').toLowerCase()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/50"
                    />

                    {/* Modal content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98, y: 8 }}
                        transition={{ duration: 0.15 }}
                        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-knotic-card border border-knotic-border rounded-xl shadow-xl overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-5 h-14 border-b border-knotic-border shrink-0">
                            <h2 className="text-[15px] font-semibold text-knotic-text truncate">{title}</h2>
                            <div className="flex items-center gap-1">
                                <button onClick={handleCopy} className="btn-ghost btn-sm" title="Copy to clipboard">
                                    {copied ? (
                                        <Check className="w-3.5 h-3.5 text-knotic-success" />
                                    ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                    )}
                                    <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
                                </button>
                                <button onClick={handleDownload} className="btn-ghost btn-sm" title="Download as TXT">
                                    <Download className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Download</span>
                                </button>
                                <div className="w-px h-5 bg-knotic-border mx-1.5" />
                                <button onClick={onClose} className="btn-ghost btn-sm !px-2" title="Close">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="flex-1 overflow-y-auto p-6 bg-knotic-card">
                            {content ? (
                                <div className="max-w-none text-sm leading-relaxed text-knotic-text/90 whitespace-pre-wrap">
                                    {content}
                                </div>
                            ) : (
                                <div className="h-full flex items-center justify-center text-sm text-knotic-muted py-16">
                                    No content available
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default DocumentViewerModal;
