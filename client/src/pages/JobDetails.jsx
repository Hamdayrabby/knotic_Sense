import { useCallback, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { ArrowLeft, AlertCircle, FileText, ChevronDown } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

import Timeline from '../components/job-details/Timeline';
import ScoreGauge from '../components/job-details/ScoreGauge';
import KeywordChips from '../components/job-details/KeywordChips';
import ImprovementPanel from '../components/job-details/ImprovementPanel';
import NotesEditor from '../components/job-details/NotesEditor';
import NextActionCard from '../components/job-details/NextActionCard';
import DetailsSkeleton from '../components/job-details/DetailsSkeleton';
import ScanningOverlay from '../components/job-details/ScanningOverlay';
import DocumentViewerModal from '../components/ui/DocumentViewerModal';

const JobDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');

    const [isCoverLetterModalOpen, setIsCoverLetterModalOpen] = useState(false);
    const [coverLetterContent, setCoverLetterContent] = useState('');
    const [isGeneratingCoverLetter, setIsGeneratingCoverLetter] = useState(false);

    const { user, setUser } = useAuth();
    const resumeHistory = user?.resumes || [];
    const [selectedResumeId, setSelectedResumeId] = useState('');

    const fetchJobDetails = useCallback(async () => {
        try {
            const response = await api.get(`/jobs/${id}`);
            setJob(response.data.data);
        } catch (err) {
            console.error('Error fetching job:', err);
            setError(err.response?.data?.message || 'Failed to load job details');
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchJobDetails();
    }, [fetchJobDetails]);

    const handleSaveNotes = async (newNotes) => {
        try {
            setJob(prev => ({ ...prev, notes: newNotes }));
            await api.put(`/jobs/${id}`, { notes: newNotes });
            toast.success('Notes saved');
        } catch (err) {
            console.error('Failed to save notes:', err);
            toast.error('Failed to save notes');
        }
    };

    const handleSaveNextAction = async ({ nextActionDate, nextActionNote }) => {
        const previousJob = job;
        const updatedFields = {
            nextActionDate: nextActionDate || null,
            nextActionNote
        };

        setJob(prev => ({ ...prev, ...updatedFields }));

        try {
            await api.put(`/jobs/${id}`, updatedFields);
            toast.success('Reminder saved');
        } catch (err) {
            setJob(previousJob);
            console.error('Failed to save reminder:', err);
            toast.error('Failed to save reminder');
            throw err;
        }
    };

    const handleAnalyze = async (file = null, forceRefresh = false) => {
        setIsAnalyzing(true);

        try {
            let response;
            if (file) {
                const formData = new FormData();
                formData.append('resume', file);
                formData.append('forceRefresh', true);
                response = await api.post(`/jobs/${id}/analyze`, formData, {
                    headers: { 'Content-Type': undefined },
                    timeout: 120000
                });
            } else {
                const payload = selectedResumeId ? { resumeId: selectedResumeId } : {};
                if (forceRefresh) payload.forceRefresh = true;

                response = await api.post(`/jobs/${id}/analyze`, payload, {
                    timeout: 120000
                });
            }

            setJob(prev => ({ ...prev, aiAnalysis: response.data.data }));

            if (response.data.history) {
                const updatedUser = { ...user, resumes: response.data.history };
                setUser(updatedUser);
                localStorage.setItem('knotic_user', JSON.stringify(updatedUser));
            }

            if (response.data.newResumeId) {
                setSelectedResumeId(response.data.newResumeId);
            }

            toast.success(response.data.cached ? 'Using cached analysis' : 'Analysis complete', { id: 'reanalyze' });
        } catch (err) {
            console.error('Analysis failed:', err);
            toast.error(err.response?.data?.message || err.message, { id: 'reanalyze' });
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleGenerateCoverLetter = async () => {
        try {
            setIsGeneratingCoverLetter(true);
            toast.loading('Drafting cover letter…', { id: 'cover-letter' });
            const response = await api.post(`/jobs/${id}/cover-letter`);
            setCoverLetterContent(response.data.data.coverLetter);
            setIsCoverLetterModalOpen(true);
            toast.success('Cover letter ready', { id: 'cover-letter' });
        } catch (err) {
            console.error('Failed to generate cover letter:', err);
            toast.error(err.response?.data?.message || 'Failed to generate cover letter', { id: 'cover-letter' });
        } finally {
            setIsGeneratingCoverLetter(false);
        }
    };

    if (isLoading) return <div className="py-4"><DetailsSkeleton /></div>;
    if (error) return (
        <div className="flex flex-col items-center justify-center py-24 text-center">
            <AlertCircle className="w-8 h-8 text-knotic-error mb-4" strokeWidth={1.5} />
            <p className="text-base font-medium text-knotic-text mb-1">{error}</p>
            <button onClick={() => navigate('/jobs')} className="mt-3 text-sm text-knotic-accent hover:underline">
                Back to jobs
            </button>
        </div>
    );
    if (!job) return null;

    const { aiAnalysis } = job;
    const score = aiAnalysis?.score || 0;
    const scoreColor = score >= 85 ? 'text-emerald-600 dark:text-emerald-400' : score >= 60 ? 'text-amber-600 dark:text-amber-400' : 'text-red-500';

    const ResumeSelector = ({ label }) => (
        resumeHistory.length > 0 ? (
            <div className="flex items-center gap-2 text-xs text-knotic-muted">
                <span>{label}</span>
                <div className="relative">
                    <select
                        value={selectedResumeId}
                        onChange={(e) => setSelectedResumeId(e.target.value)}
                        className="appearance-none bg-knotic-card border border-knotic-border rounded-md pl-2.5 pr-7 h-7 text-[13px] focus:outline-none focus:border-knotic-accent cursor-pointer"
                    >
                        <option value="">Default profile CV</option>
                        {[...resumeHistory].reverse().map(r => (
                            <option key={r._id} value={r._id}>{r.fileName}</option>
                        ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-knotic-muted" />
                </div>
            </div>
        ) : (
            <p className="text-xs text-knotic-muted">Using default profile resume</p>
        )
    );

    return (
        <div className="max-w-[1500px] mx-auto relative min-h-screen">
            <AnimatePresence>
                {isAnalyzing && <ScanningOverlay />}
            </AnimatePresence>

            {/* Header */}
            <div className="mb-10">
                <button
                    onClick={() => navigate('/jobs')}
                    className="inline-flex items-center gap-1.5 text-[13px] text-knotic-muted hover:text-knotic-text transition-colors mb-6"
                >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to jobs
                </button>

                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div className="min-w-0">
                        <h1 className="text-2xl font-semibold tracking-tight text-knotic-text mb-1">{job.position}</h1>
                        <p className="text-sm text-knotic-muted">{job.company}{job.location ? ` · ${job.location}` : ''}</p>

                        {/* CV selector under title */}
                        <div className="mt-4">
                            {!aiAnalysis
                                ? <ResumeSelector label="Using CV:" />
                                : <ResumeSelector label="Test against CV:" />}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col items-stretch md:items-end gap-3 shrink-0">
                        {!aiAnalysis ? (
                            <>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="file"
                                        id="job-resume-upload"
                                        className="hidden"
                                        accept=".pdf"
                                        onChange={(e) => {
                                            if (e.target.files?.[0]) handleAnalyze(e.target.files[0]);
                                        }}
                                    />
                                    <label htmlFor="job-resume-upload" className="btn-ghost cursor-pointer">
                                        Upload custom CV
                                    </label>
                                    <button onClick={() => handleAnalyze()} className="btn-primary">
                                        Run analysis
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center flex-wrap gap-2 justify-end">
                                <div className={`inline-flex items-center gap-2.5 px-3.5 h-9 rounded-lg border mr-1 ${score >= 85 ? 'border-emerald-500/30 bg-emerald-500/[0.07]' :
                                    score >= 60 ? 'border-amber-500/30 bg-amber-500/[0.07]' :
                                        'border-red-500/30 bg-red-500/[0.07]'
                                    }`}>
                                    <span className={`text-sm font-semibold tabular-nums ${scoreColor}`}>{score}%</span>
                                    <span className="w-px h-4 bg-knotic-border" />
                                    <span className="text-xs text-knotic-muted">{aiAnalysis.visibility?.zone || 'Calculated'}</span>
                                </div>

                                <input
                                    type="file"
                                    id="job-resume-reupload"
                                    className="hidden"
                                    accept=".pdf"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            toast.loading('Re-analyzing with new CV…', { id: 'reanalyze' });
                                            handleAnalyze(file);
                                            e.target.value = '';
                                        }
                                    }}
                                />
                                <label htmlFor="job-resume-reupload" className="btn-secondary btn-sm !h-9 cursor-pointer">
                                    <FileText className="w-3.5 h-3.5" /> Update CV
                                </label>
                                <button
                                    onClick={() => {
                                        toast.loading('Re-analyzing…', { id: 'reanalyze' });
                                        handleAnalyze(null, true);
                                    }}
                                    className="btn-secondary btn-sm !h-9"
                                >
                                    Re-analyze
                                </button>
                                <button
                                    onClick={handleGenerateCoverLetter}
                                    disabled={isGeneratingCoverLetter}
                                    className="btn-secondary btn-sm !h-9"
                                >
                                    {isGeneratingCoverLetter ? 'Drafting…' : 'Cover letter'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

                {/* LEFT: tabs & content */}
                <div className="lg:col-span-8">
                    <div className="flex border-b border-knotic-border mb-8">
                        {[
                            { key: 'overview', label: 'Overview & analysis' },
                            { key: 'notes', label: 'Interview notes' },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`px-4 pb-2.5 -mb-px text-sm font-medium transition-colors border-b-2 ${activeTab === tab.key
                                    ? 'border-knotic-text text-knotic-text'
                                    : 'border-transparent text-knotic-muted hover:text-knotic-text'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="min-h-[500px] fade-in" key={activeTab}>
                        {activeTab === 'overview' ? (
                            <div className="space-y-10">
                                {aiAnalysis ? (
                                    <>
                                        {/* Score breakdown */}
                                        <section>
                                            <h3 className="eyebrow mb-5">Match breakdown</h3>
                                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-y-6 gap-x-2 py-6 border-y border-knotic-border">
                                                <ScoreGauge score={aiAnalysis.scoreBreakdown?.keywords || 0} label="Keywords" size="sm" />
                                                <ScoreGauge score={aiAnalysis.scoreBreakdown?.skills || 0} label="Skills" size="sm" />
                                                <ScoreGauge score={aiAnalysis.scoreBreakdown?.experience || 0} label="Experience" size="sm" />
                                                <ScoreGauge score={aiAnalysis.scoreBreakdown?.education || 0} label="Education" size="sm" />
                                                <ScoreGauge score={aiAnalysis.scoreBreakdown?.formatting || 0} label="Format" size="sm" />
                                            </div>
                                        </section>

                                        {/* Advice & keywords */}
                                        <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                            <div>
                                                <h3 className="eyebrow mb-5">Improvement plan</h3>
                                                <ImprovementPanel analysis={aiAnalysis} />
                                            </div>
                                            <div>
                                                <h3 className="eyebrow mb-5">Keyword gaps</h3>
                                                <KeywordChips matched={aiAnalysis.matchedKeywords} missing={aiAnalysis.missingKeywords} />
                                            </div>
                                        </section>
                                    </>
                                ) : (
                                    <div className="rounded-xl border border-dashed border-knotic-border p-10 text-center">
                                        <h3 className="text-base font-medium text-knotic-text mb-2">No analysis yet</h3>
                                        <p className="text-sm text-knotic-muted max-w-sm mx-auto leading-relaxed">
                                            Run the analysis to see how well your resume matches this job description.
                                        </p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <NotesEditor initialNotes={job.notes} onSave={handleSaveNotes} />
                        )}
                    </div>
                </div>

                {/* RIGHT: reminder & timeline */}
                <div className="lg:col-span-4 space-y-10">
                    <NextActionCard
                        key={`${job._id}-${job.nextActionDate || ''}-${job.nextActionNote || ''}`}
                        date={job.nextActionDate}
                        note={job.nextActionNote}
                        onSave={handleSaveNextAction}
                    />

                    <section className="lg:sticky lg:top-10">
                        <h3 className="eyebrow mb-5">Activity timeline</h3>
                        <Timeline history={job.statusHistory} />
                    </section>
                </div>
            </div>

            <DocumentViewerModal
                isOpen={isCoverLetterModalOpen}
                onClose={() => setIsCoverLetterModalOpen(false)}
                title="AI-generated cover letter"
                content={coverLetterContent}
            />
        </div>
    );
};

export default JobDetails;

