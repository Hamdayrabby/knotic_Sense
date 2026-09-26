import { motion, AnimatePresence } from 'framer-motion';
import { X, Download } from 'lucide-react';
import { PDFViewer, PDFDownloadLink } from '@react-pdf/renderer';

const PDFViewerModal = ({ isOpen, onClose, title, document }) => {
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
                        className="relative w-full max-w-5xl h-[90vh] flex flex-col bg-knotic-card border border-knotic-border rounded-xl shadow-xl overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-5 h-14 border-b border-knotic-border shrink-0">
                            <h2 className="text-[15px] font-semibold text-knotic-text">{title}</h2>
                            <div className="flex items-center gap-1">
                                <PDFDownloadLink document={document} fileName={`${title.replace(/\s+/g, '_').toLowerCase()}.pdf`}>
                                    {({ loading }) => (
                                        <button disabled={loading} className="btn-secondary btn-sm !h-8">
                                            <Download className="w-3.5 h-3.5" />
                                            <span className="hidden sm:inline">{loading ? 'Preparing…' : 'Download'}</span>
                                        </button>
                                    )}
                                </PDFDownloadLink>
                                <div className="w-px h-5 bg-knotic-border mx-1.5" />
                                <button onClick={onClose} className="btn-ghost btn-sm !px-2" title="Close">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="flex-1 bg-knotic-subtle overflow-hidden rounded-b-xl">
                            <PDFViewer width="100%" height="100%" className="border-none">
                                {document}
                            </PDFViewer>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default PDFViewerModal;
