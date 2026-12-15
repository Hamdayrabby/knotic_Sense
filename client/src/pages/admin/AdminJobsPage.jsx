import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import JobsTable from '../../components/admin/JobsTable';

const AdminJobsPage = () => {
    const [jobs, setJobs] = useState([]);
    const [jobsTotal, setJobsTotal] = useState(0);
    const [jobsPage, setJobsPage] = useState(1);
    const [jobsLimit, setJobsLimit] = useState(15);
    const [jobsSearch, setJobsSearch] = useState('');
    const [jobsStatus, setJobsStatus] = useState('');
    const [jobsLoading, setJobsLoading] = useState(false);

    const searchDebounce = useRef(null);
    const jobsSearchRef = useRef(jobsSearch);
    jobsSearchRef.current = jobsSearch;

    const fetchJobs = useCallback(async (page = 1, search = '', status = '', limit = 15) => {
        setJobsLoading(true);
        try {
            const { data } = await api.get('/admin/jobs', {
                params: { page, limit, search, status },
            });
            setJobs(data.data);
            setJobsTotal(data.pagination.total);
            setJobsPage(page);
        } catch (err) {
            console.error('Failed to fetch jobs', err);
        } finally {
            setJobsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchJobs(1, jobsSearchRef.current, jobsStatus, jobsLimit);
    }, [fetchJobs, jobsStatus, jobsLimit]);

    const handleJobSearch = (val) => {
        setJobsSearch(val);
        clearTimeout(searchDebounce.current);
        searchDebounce.current = setTimeout(() => fetchJobs(1, val, jobsStatus, jobsLimit), 350);
    };

    const handleDeleteJob = async (jobId) => {
        try {
            await api.delete(`/admin/jobs/${jobId}`);
            const nextPage = jobs.length === 1 && jobsPage > 1 ? jobsPage - 1 : jobsPage;
            await fetchJobs(nextPage, jobsSearch, jobsStatus, jobsLimit);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete job');
            throw err;
        }
    };

    const handleExport = () => {
        const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        window.open(`${baseURL}/admin/export/jobs`, '_blank');
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Jobs</h1>
                    <p className="text-knotic-muted text-sm mt-1">All tracked job applications across users</p>
                </div>
                <button
                    onClick={() => fetchJobs(jobsPage, jobsSearch, jobsStatus, jobsLimit)}
                    className="btn-secondary btn-sm"
                >
                    <RefreshCw size={13} className={jobsLoading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            <JobsTable
                jobs={jobs}
                jobsTotal={jobsTotal}
                jobsPage={jobsPage}
                jobsLimit={jobsLimit}
                jobsSearch={jobsSearch}
                jobsStatus={jobsStatus}
                jobsLoading={jobsLoading}
                onSearchChange={handleJobSearch}
                onStatusFilterChange={(val) => setJobsStatus(val)}
                onPageChange={(p) => fetchJobs(p, jobsSearch, jobsStatus, jobsLimit)}
                onLimitChange={(newLimit) => setJobsLimit(newLimit)}
                onExport={handleExport}
                onDeleteJob={handleDeleteJob}
            />
        </div>
    );
};

export default AdminJobsPage;
