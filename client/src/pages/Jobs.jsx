import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import api from '../services/api';
import EmptyState from '../components/jobs/EmptyState';
import AddJobModal from '../components/jobs/AddJobModal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Pagination from '../components/ui/Pagination';
import JobsControls from '../components/jobs/JobsControls';
import JobCard from '../components/jobs/JobCard';
import JobRow from '../components/jobs/JobRow';

const Jobs = () => {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(15);
    const [isLoading, setIsLoading] = useState(true);
    const [analyzingIds, setAnalyzingIds] = useState(new Set());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [sortBy, setSortBy] = useState('updatedAt');
    const [sortOrder, setSortOrder] = useState('desc');

    // Debounce search input before hitting the server
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery.trim());
            setPage(1);
        }, 350);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const fetchJobs = useCallback(async () => {
        setIsLoading(true);
        try {
            const params = {
                page,
                limit,
                sortBy,
                sortOrder,
            };
            if (debouncedSearch) params.search = debouncedSearch;
            if (statusFilter) params.status = statusFilter;

            const response = await api.get('/jobs', { params });
            setJobs(response.data.data || []);
            setTotal(response.data.pagination?.total ?? (response.data.data?.length || 0));
        } catch (error) {
            console.error('Failed to fetch jobs:', error);
        } finally {
            setIsLoading(false);
        }
    }, [page, limit, debouncedSearch, statusFilter, sortBy, sortOrder]);

    useEffect(() => {
        fetchJobs();
    }, [fetchJobs]);

    const handleCreateJob = async (jobData) => {
        await api.post('/jobs', jobData);
        toast.success('Job added successfully');
        if (page !== 1) {
            setPage(1);
        } else {
            fetchJobs();
        }
    };

    const handleStatusChange = async (jobId, newStatus) => {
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
            setJobs(previousJobs);
            console.error('Failed to update status:', error);
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;

        setIsDeleting(true);
        try {
            await api.delete(`/jobs/${deleteTarget}`);
            setDeleteTarget(null);
            toast.success('Job deleted');
            if (jobs.length === 1 && page > 1) {
                setPage((p) => p - 1);
            } else {
                fetchJobs();
            }
        } catch (error) {
            console.error('Failed to delete job:', error);
        } finally {
            setIsDeleting(false);
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const toggleSort = (field) => {
        if (sortBy === field) {
            setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortBy(field);
            setSortOrder('desc');
        }
        setPage(1);
    };

    const handleStatusFilterChange = (val) => {
        setStatusFilter(val);
        setPage(1);
    };

    const clearFilters = () => {
        setSearchQuery('');
        setDebouncedSearch('');
        setStatusFilter('');
        setPage(1);
    };

    const hasActiveFilters = Boolean(debouncedSearch || statusFilter);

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

            {!isLoading && total === 0 && !hasActiveFilters ? (
                <EmptyState onAddJob={() => setIsModalOpen(true)} />
            ) : (
                <>
                    <JobsControls
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        statusFilter={statusFilter}
                        setStatusFilter={handleStatusFilterChange}
                        sortBy={sortBy}
                        sortOrder={sortOrder}
                        toggleSort={toggleSort}
                    />

                    {isLoading ? (
                        <div className="flex items-center justify-center py-20">
                            <div className="w-6 h-6 border-2 border-knotic-border border-t-knotic-muted rounded-full animate-spin" />
                        </div>
                    ) : jobs.length === 0 ? (
                        <div className="border border-knotic-border rounded-xl bg-knotic-card p-10 text-center">
                            <p className="text-sm font-medium text-knotic-text">No jobs match your filters</p>
                            <p className="text-xs text-knotic-muted mt-1 mb-4">
                                Try adjusting your search query or status filter.
                            </p>
                            <button type="button" onClick={clearFilters} className="btn-secondary btn-sm">
                                Clear filters
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Mobile card view */}
                            <div className="md:hidden space-y-3">
                                {jobs.map((job) => (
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
                                        {jobs.map((job) => (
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

                            <Pagination
                                page={page}
                                total={total}
                                limit={limit}
                                onPage={setPage}
                                onLimitChange={(newLimit) => {
                                    setLimit(newLimit);
                                    setPage(1);
                                }}
                            />
                        </>
                    )}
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
