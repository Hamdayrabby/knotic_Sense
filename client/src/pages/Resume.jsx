import { useState, lazy, Suspense } from 'react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Upload, AlertCircle, CheckCircle2, Loader2, FileText } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ResumeUploader from '../components/resume/ResumeUploader';
import ResumeHistory from '../components/resume/ResumeHistory';
import CandidateProfile from '../components/resume/CandidateProfile';
import AtsReadiness from '../components/resume/AtsReadiness';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { FileText as FileTextIcon } from 'lucide-react';

// @react-pdf/renderer is ~1.3MB — only load it if the user opens the PDF viewer
const ResumePdfModal = lazy(() => import('../components/resume/ResumePdfModal'));

const MotionDiv = motion.div;

const Resume = () => {
    const { user, setUser } = useAuth();
    const [file, setFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isCalculating, setIsCalculating] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');
    const [activeResumeId, setActiveResumeId] = useState(null);
    const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState(null);
    const [isDeletingResume, setIsDeletingResume] = useState(false);
    // Which historical CV is being viewed (null = the current/default one)
    const [viewedResumeId, setViewedResumeId] = useState(null);

    let resumeHistory = user?.resumes || [];

    const viewedHistoryItem = viewedResumeId
        ? resumeHistory.find(r => r._id === viewedResumeId) || null
        : null;

    // Effective resume being displayed: viewed history item, else current
    const resumeData = viewedHistoryItem
        ? viewedHistoryItem.structured
        : (user?.resumeStructured || null);
    const analysisData = resumeData?._analysis || null;
    const isViewingHistory = !!viewedHistoryItem;

    if (resumeHistory.length === 0 && resumeData) {
        resumeHistory = [{
            _id: 'legacy-resume',
            fileName: 'Previous upload',
            structured: resumeData,
            uploadedAt: user?.updatedAt || new Date()
        }];
    }

    const handleDeleteResume = (resumeId, e) => {
        e.stopPropagation();
        setDeleteTargetId(resumeId);
    };

    const confirmDeleteResume = async () => {
        const resumeId = deleteTargetId;
        if (!resumeId) return;

        setIsDeletingResume(true);
        try {
            const res = await api.delete(`/resume/${resumeId}`);
            const updatedResumes = res.data.data;
            const updatedUser = { ...user, resumes: updatedResumes };

            if (resumeId === 'legacy-resume' || updatedResumes.length === 0) {
                updatedUser.resumeStructured = null;
                updatedUser.resumes = updatedResumes;
            } else if (JSON.stringify(user.resumeStructured) === JSON.stringify(resumeHistory.find(r => r._id === resumeId)?.structured)) {
                const latest = updatedResumes[updatedResumes.length - 1];
                updatedUser.resumeStructured = latest.structured;
            }

            // If the deleted CV was being viewed, fall back to the current one
            if (viewedResumeId === resumeId) {
                setViewedResumeId(null);
            }

            setUser(updatedUser);
            localStorage.setItem('knotic_user', JSON.stringify(updatedUser));
            setDeleteTargetId(null);
            toast.success('Resume deleted');
        } catch (error) {
            console.error('Delete failed:', error);
            toast.error('Failed to delete resume');
        }
    };

    // Load a historical CV into the main view (info + tabs + score)
    const handleSelectResume = (resume) => {
        setViewedResumeId(resume._id);
        setActiveTab('overview');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && selectedFile.type === 'application/pdf') {
            if (selectedFile.size > 2 * 1024 * 1024) {
                toast.error('File size must be less than 2MB');
                return;
            }
            setFile(selectedFile);
        } else {
            toast.error('Please select a valid PDF file');
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('resume', file);

        try {
            const response = await api.post('/resume/test-upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const { structured, history } = response.data.data;
            const newResume = history[history.length - 1];

            const updatedUser = { ...user, resumeStructured: structured, resumes: history };
            setUser(updatedUser);
            setActiveResumeId(newResume._id);
            setViewedResumeId(null); // new upload becomes the current CV
            localStorage.setItem('knotic_user', JSON.stringify(updatedUser));

            setFile(null);
            toast.success('Resume parsed successfully');

            handleCalculateScore(newResume._id);

        } catch (error) {
            console.error('Upload failed:', error);
            const msg = error.response?.data?.message || 'Upload failed';
            toast.error(msg);
        } finally {
            setIsUploading(false);
        }
    };

    const handleCalculateScore = async (overrideResumeId = null) => {
        setIsCalculating(true);
        const toastId = toast.loading('Analyzing resume strength…');
        try {
            // Score whichever CV is being viewed; fall back to last uploaded
            const targetId = overrideResumeId || viewedResumeId || activeResumeId;
            const res = await api.post('/resume/score', { resumeId: targetId });

            const updatedUser = { ...user };

            if (res.data.history) {
                updatedUser.resumes = res.data.history;

                if (targetId && targetId !== 'legacy-resume') {
                    const scoredCV = res.data.history.find(r => r._id === targetId);
                    // When viewing a historical CV, its updated structured data (with the
                    // new _analysis) flows through user.resumes — don't touch resumeStructured
                    if (scoredCV && viewedResumeId !== targetId) {
                        updatedUser.resumeStructured = scoredCV.structured;
                    }
                } else if (res.data.resumeStructured) {
                    updatedUser.resumeStructured = res.data.resumeStructured;
                } else {
                    updatedUser.resumeStructured = { ...user.resumeStructured, _analysis: res.data.data };
                }
            } else {
                updatedUser.resumeStructured = { ...user.resumeStructured, _analysis: res.data.data };
            }

            setUser(updatedUser);
            localStorage.setItem('knotic_user', JSON.stringify(updatedUser));

            toast.success('Analysis complete', { id: toastId });
        } catch (err) {
            console.error(err);
            toast.error('Scoring failed', { id: toastId });
        } finally {
            setIsCalculating(false);
        }
    };

    if (!resumeData && !file) {
        return (
            <ResumeUploader
                file={file}
                handleFileChange={handleFileChange}
                handleUpload={handleUpload}
                isUploading={isUploading}
            />
        );
    }

    return (
        <div className="max-w-[1500px] mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-10">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-knotic-text mb-1">Resume</h1>
                    <p className="text-sm text-knotic-muted">Parsed data and AI insights for your CV</p>
                </div>

                <div className="flex items-center gap-2">
                    <label className="btn-secondary cursor-pointer">
                        <input
                            type="file"
                            accept=".pdf"
                            onChange={(e) => {
                                handleFileChange(e);
                                if (e.target.files[0]) toast('File selected — click Analyze to process.');
                            }}
                            className="hidden"
                        />
                        <Upload className="w-3.5 h-3.5" strokeWidth={1.75} />
                        Update resume
                    </label>

                    <button onClick={() => setIsPdfModalOpen(true)} className="btn-secondary">
                        <FileText className="w-3.5 h-3.5" strokeWidth={1.75} />
                        View PDF
                    </button>

                    {file && (
                        <button
                            onClick={handleUpload}
                            disabled={isUploading}
                            className="btn-primary"
                        >
                            {isUploading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Processing…
                                </>
                            ) : (
                                'Analyze CV'
                            )}
                        </button>
                    )}
                </div>
            </div>

            {file && (
                <div className="mb-8 flex items-center gap-2 text-[13px] text-knotic-muted px-3.5 py-2.5 rounded-lg border border-knotic-border bg-knotic-card w-fit">
                    <FileText className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                    Ready to process: <span className="text-knotic-text font-medium">{file.name}</span>
                </div>
            )}

            {/* Viewing a historical CV banner */}
            {isViewingHistory && (
                <div className="mb-8 flex items-center justify-between gap-4 px-3.5 py-2.5 rounded-lg border border-knotic-accent/30 bg-knotic-accent/[0.06]">
                    <p className="text-[13px] text-knotic-text truncate">
                        Viewing history: <span className="font-medium">{viewedHistoryItem.fileName}</span>
                        {analysisData?.overallScore != null && (
                            <span className="text-knotic-muted"> · ATS score {analysisData.overallScore}%</span>
                        )}
                    </p>
                    <button
                        onClick={() => setViewedResumeId(null)}
                        className="text-[13px] font-medium text-knotic-accent hover:underline shrink-0"
                    >
                        Back to current CV
                    </button>
                </div>
            )}

            {/* Main grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                {/* LEFT */}
                <div className="lg:col-span-4 space-y-10">
                    <ResumeHistory
                        resumeHistory={resumeHistory}
                        resumeData={resumeData}
                        handleSelectResume={handleSelectResume}
                        handleDeleteResume={handleDeleteResume}
                    />

                    <CandidateProfile candidate={resumeData?.candidate} />

                    <AtsReadiness
                        analysisData={analysisData}
                        handleCalculateScore={handleCalculateScore}
                        isCalculating={isCalculating}
                    />
                </div>

                {/* RIGHT */}
                <div className="lg:col-span-8">
                    <div className="flex border-b border-knotic-border mb-8 overflow-x-auto">
                        {['overview', 'skills', 'experience', 'education'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 pb-2.5 -mb-px text-sm font-medium transition-colors border-b-2 capitalize whitespace-nowrap ${activeTab === tab
                                    ? 'border-knotic-text text-knotic-text'
                                    : 'border-transparent text-knotic-muted hover:text-knotic-text'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <div className="min-h-[400px]" key={activeTab}>
                        {activeTab === 'overview' && (
                            <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10 fade-in">
                                {analysisData ? (
                                    <>
                                        {analysisData.suggestedJobs?.length > 0 && (
                                            <section>
                                                <h3 className="eyebrow mb-4">Suggested roles</h3>
                                                <div className="flex flex-wrap gap-2">
                                                    {analysisData.suggestedJobs.map((job, i) => (
                                                        <span key={i} className="px-2.5 py-1 rounded-md bg-knotic-subtle text-[13px] text-knotic-text">
                                                            {job}
                                                        </span>
                                                    ))}
                                                </div>
                                            </section>
                                        )}

                                        <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                            <div>
                                                <h3 className="text-[13px] font-medium text-knotic-text mb-3 inline-flex items-center gap-1.5">
                                                    Top strengths
                                                    <CheckCircle2 className="w-3.5 h-3.5 text-knotic-success" strokeWidth={1.75} />
                                                </h3>
                                                <ul className="space-y-2.5">
                                                    {analysisData.strengths?.map((item, i) => (
                                                        <li key={i} className="text-sm text-knotic-muted leading-relaxed flex gap-2.5">
                                                            <span className="w-1 h-1 rounded-full bg-knotic-muted mt-2 shrink-0" />
                                                            {item}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            <div>
                                                <h3 className="text-[13px] font-medium text-knotic-text mb-3 inline-flex items-center gap-1.5">
                                                    Focus areas
                                                    <AlertCircle className="w-3.5 h-3.5 text-knotic-warning" strokeWidth={1.75} />
                                                </h3>
                                                <ul className="space-y-2.5">
                                                    {analysisData.improvements?.map((item, i) => (
                                                        <li key={i} className="text-sm text-knotic-muted leading-relaxed flex gap-2.5">
                                                            <span className="w-1 h-1 rounded-full bg-knotic-warning mt-2 shrink-0" />
                                                            {item}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </section>

                                        {analysisData.summary && (
                                            <section className="pt-8 border-t border-knotic-border">
                                                <h3 className="eyebrow mb-4">Professional summary</h3>
                                                <p className="text-[15px] leading-relaxed text-knotic-muted">{analysisData.summary}</p>
                                            </section>
                                        )}
                                    </>
                                ) : (
                                    <div className="rounded-xl border border-dashed border-knotic-border p-10 text-center">
                                        <h3 className="text-base font-medium text-knotic-text mb-2">No analysis yet</h3>
                                        <p className="text-sm text-knotic-muted leading-relaxed max-w-sm mx-auto">
                                            Run the ATS analysis to see AI insights about your resume.
                                        </p>
                                    </div>
                                )}
                            </MotionDiv>
                        )}

                        {activeTab === 'skills' && (
                            <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-9 fade-in">
                                {resumeData?.skills ? (
                                    Object.entries(resumeData.skills).map(([category, items]) => (
                                        items && items.length > 0 && (
                                            <div key={category}>
                                                <h3 className="eyebrow mb-4">{category}</h3>
                                                <div className="flex flex-wrap gap-2">
                                                    {items.map((skill, i) => (
                                                        <span key={i} className="px-2.5 py-1 rounded-md bg-knotic-subtle text-[13px] text-knotic-text">
                                                            {skill}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )
                                    ))
                                ) : (
                                    <p className="text-sm text-knotic-muted">No skills parsed.</p>
                                )}
                            </MotionDiv>
                        )}

                        {activeTab === 'experience' && (
                            <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fade-in">
                                {resumeData?.experience?.length > 0 ? (
                                    <div className="divide-y divide-knotic-border">
                                        {resumeData.experience.map((role, i) => (
                                            <div key={i} className="py-6 first:pt-0 last:pb-0">
                                                <div className="flex justify-between items-start gap-4 mb-1">
                                                    <h3 className="text-[15px] font-semibold text-knotic-text">{role.role}</h3>
                                                    <span className="text-xs text-knotic-muted whitespace-nowrap tabular-nums pt-1">
                                                        {role.duration || 'Date unknown'}
                                                    </span>
                                                </div>
                                                <p className="text-[13px] text-knotic-muted mb-4">{role.company}</p>
                                                <ul className="space-y-2">
                                                    {role.details?.map((detail, j) => (
                                                        <li key={j} className="text-sm text-knotic-muted leading-relaxed flex gap-2.5">
                                                            <span className="w-1 h-1 rounded-full bg-knotic-border mt-2 shrink-0" />
                                                            {detail}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-knotic-muted">No experience found.</p>
                                )}
                            </MotionDiv>
                        )}

                        {activeTab === 'education' && (
                            <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fade-in">
                                {resumeData?.education?.length > 0 ? (
                                    <div className="divide-y divide-knotic-border">
                                        {resumeData.education.map((edu, i) => (
                                            <div key={i} className="py-6 first:pt-0 last:pb-0">
                                                <h3 className="text-[15px] font-semibold text-knotic-text mb-1">{edu.institution}</h3>
                                                <p className="text-sm text-knotic-muted">
                                                    {edu.degree}{edu.field ? ` in ${edu.field}` : ''}
                                                </p>
                                                <div className="flex gap-4 mt-2 text-xs text-knotic-muted tabular-nums">
                                                    <span>{edu.start} – {edu.end || 'Present'}</span>
                                                    {edu.gpa && <span>GPA: {edu.gpa}</span>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-knotic-muted">No education found.</p>
                                )}
                            </MotionDiv>
                        )}
                    </div>
                </div>
            </div>

            <Suspense fallback={null}>
                <ResumePdfModal
                    isOpen={isPdfModalOpen}
                    onClose={() => setIsPdfModalOpen(false)}
                    title={isViewingHistory ? viewedHistoryItem.fileName : 'Resume PDF'}
                    data={resumeData}
                />
            </Suspense>

            <ConfirmDialog
                isOpen={!!deleteTargetId}
                onClose={() => setDeleteTargetId(null)}
                onConfirm={confirmDeleteResume}
                title="Delete Resume"
                message="Are you sure you want to delete this resume? This action cannot be undone."
                confirmText="Delete"
                isLoading={isDeletingResume}
            />
        </div>
    );
};

export default Resume;

