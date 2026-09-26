import PDFViewerModal from '../ui/PDFViewerModal';
import ResumePDF from './ResumePDF';

/**
 * Wrapper that keeps @react-pdf/renderer (~1.3MB) out of the main bundle.
 * Resume.jsx lazy-loads THIS component, so the PDF stack is only fetched
 * when the user actually opens the viewer.
 */
const ResumePdfModal = ({ isOpen, onClose, title, data }) => (
    <PDFViewerModal
        isOpen={isOpen}
        onClose={onClose}
        title={title}
        document={<ResumePDF data={data} />}
    />
);

export default ResumePdfModal;
