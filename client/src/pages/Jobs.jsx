import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Loader2 } from 'lucide-react';
import api from '../services/api';
import EmptyState from '../components/jobs/EmptyState';
import AddJobModal from '../components/jobs/AddJobModal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import JobsControls from '../components/jobs/JobsControls';
import JobCard from '../components/jobs/JobCard';
import JobRow from '../components/jobs/JobRow';

const Jobs = () => {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [analyzingIds, setAnalyzingIds] = useState(new Set());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('updatedAt'); // updatedAt, score, status
    const [sortOrder, setSortOrder] = useState('desc');

    // Fetch jobs on mount
    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const response = await api.get('/jobs');
            setJobs(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch jobs:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Create job
    const handleCreateJob = async (jobData) => {
        const response = await api.post('/jobs', jobData);
        setJobs((prev) => [response.data.data, ...prev]);
        toast.success('Job added successfully');
    };

    // Update status (optimistic)
    const handleStatusChange = async (jobId, newStatus) => {
        // Optimistic update
        const previousJobs = [...jobs];
        setJobs((prev) =>
            prev.map((job) =>
                job._id === jobId ? { ...job, status: newStatus } : job
            )
        );

        try {
            await api.patch(`/jobs/${jobId}/status`, { status: newStatus });
            toast.success('Status updated');
        } catch (error) {
            // Revert on failure
            setJobs(previousJobs);
            console.error('Failed to update status:', error);
        }
    };

    // Delete job
    const handleDelete = async () => {
        if (!deleteTarget) return;

        setIsDeleting(true);
        try {
            await api.delete(`/jobs/${deleteTarget}`);
            setJobs((prev) => prev.filter((job) => job._id !== deleteTarget));
            setDeleteTarget(null);
            toast.success('Job deleted');
        } catch (error) {
            console.error('Failed to delete job:', error);
        } finally {
            setIsDeleting(false);
        }
    };

    // Filtered and sorted jobs
    const filteredJobs = useMemo(() => {
        let result = [...jobs];

        // Search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(
                (job) =>
                    job.company.toLowerCase().includes(query) ||
                    job.position.toLowerCase().includes(query)
            );
        }

        // Sort
        result.sort((a, b) => {
            let aVal, bVal;

            switch (sortBy) {
                case 'score':
                    aVal = a.aiAnalysis?.score || 0;
                    bVal = b.aiAnalysis?.score || 0;
                    break;
                case 'status': {
                    const statusOrder = { Interested: 0, Applied: 1, Interviewing: 2, Offer: 3, Rejected: 4 };
                    aVal = statusOrder[a.status] || 0;
                    bVal = statusOrder[b.status] || 0;
                    break;
                }
                default:
                    aVal = new Date(a.updatedAt).getTime();
                    bVal = new Date(b.updatedAt).getTime();
            }

            return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        });

        return result;
    }, [jobs, searchQuery, sortBy, sortOrder]);

    // Format date
    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    // Toggle sort
    const toggleSort = (field) => {
        if (sortBy === field) {
            setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortBy(field);
            setSortOrder('desc');
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="w-6 h-6 border-2 border-knotic-border border-t-knotic-muted rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-[1500px] mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-knotic-text">Jobs</h1>
                    <p className="text-sm text-knotic-muted mt-1">
                        Track and manage your applications
                    </p>
                </div>
                <button onClick={() => setIsModalOpen(true)} className="btn-primary">
                    <Plus className="w-4 h-4" />
                    Add job
                </button>
            </div>

            {jobs.length === 0 ? (
                <EmptyState onAddJob={() => setIsModalOpen(true)} />
            ) : (
                <>
                    <JobsControls
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        sortBy={sortBy}
                        toggleSort={toggleSort}
                    />

                    {/* Mobile card view */}
                    <div className="md:hidden space-y-3">
                        {filteredJobs.map((job) => (
                            <JobCard
                                key={job._id}
                                job={job}
                                navigate={navigate}
                                handleStatusChange={handleStatusChange}
                                setDeleteTarget={setDeleteTarget}
                                formatDate={formatDate}
                            />
                        ))}
                    </div>

                    {/* Desktop table view */}
                    <div className="hidden md:block border border-knotic-border rounded-xl overflow-hidden bg-knotic-card">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-knotic-border">
                                    <th className="text-left px-5 py-3 text-xs font-medium text-knotic-muted">Company &amp; role</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-knotic-muted">Date</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-knotic-muted">Status</th>
                                    <th className="text-center px-5 py-3 text-xs font-medium text-knotic-muted">Match</th>
                                    <th className="w-12" />
                                </tr>
                            </thead>
                            <tbody>
                                {filteredJobs.map((job) => (
                                    <JobRow
                                        key={job._id}
                                        job={job}
                                        navigate={navigate}
                                        handleStatusChange={handleStatusChange}
                                        handleAnalyze={async (e, targetJob) => {
                                            e.stopPropagation();
                                            setAnalyzingIds(prev => new Set(prev).add(targetJob._id));

                                            try {
                                                const res = await api.post(`/jobs/${targetJob._id}/analyze`);
                                                const analysis = res.data.data;

                                                setJobs(prev => prev.map(j =>
                                                    j._id === targetJob._id ? { ...j, aiAnalysis: analysis } : j
                                                ));

                                                toast.success('Analysis Complete!');
                                            } catch (err) {
                                                console.error(err);
                                                if (err.response?.status === 400 && err.response?.data?.message?.includes('resume')) {
                                                    toast.error('Please upload a resume first');
                                                    navigate('/resume');
                                                } else if (err.response?.status === 400 && err.response?.data?.message?.includes('description')) {
                                                    toast.error('Add job description first');
                                                    navigate(`/jobs/${targetJob._id}`);
                                                } else {
                                                    toast.error('Analysis Failed');
                                                }
                                            } finally {
                                                setAnalyzingIds(prev => {
                                                    const next = new Set(prev);
                                                    next.delete(targetJob._id);
                                                    return next;
                                                });
                                            }
                                        }}
                                        analyzingIds={analyzingIds}
                                        setDeleteTarget={setDeleteTarget}
                                        formatDate={formatDate}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Results count */}
                    <p className="text-[13px] text-knotic-muted mt-4">
                        Showing {filteredJobs.length} of {jobs.length} jobs
                    </p>
                </>
            )}

            {/* Add Job Modal */}
            <AddJobModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleCreateJob}
            />

            {/* Delete Confirmation */}
            <ConfirmDialog
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                title="Delete Job"
                message="Are you sure you want to delete this job? This action cannot be undone."
                confirmText="Delete"
                isLoading={isDeleting}
            />
        </div>
    );
};

export default Jobs;

