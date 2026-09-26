import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
    Loader2, CalendarClock, ArrowRight, ArrowUpRight, CheckCircle2
} from 'lucide-react';

const statusStyles = {
    Wishlist: { dot: 'bg-knotic-muted' },
    Applied: { dot: 'bg-blue-500' },
    Interviewing: { dot: 'bg-amber-500' },
    Offer: { dot: 'bg-emerald-500' },
    Rejected: { dot: 'bg-red-400' },
};

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await api.get('/jobs');
                setJobs(response.data.data || []);
            } catch (error) {
                console.error('Failed to fetch jobs for dashboard:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchJobs();
    }, []);

    const statsData = useMemo(() => {
        const total = jobs.length;
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        const dueFollowUps = jobs.filter(j =>
            j.nextActionDate &&
            new Date(j.nextActionDate) <= today &&
            !['Offer', 'Rejected'].includes(j.status)
        ).length;
        const interviewing = jobs.filter(j =>
            j.status === 'Interviewing' ||
            (j.statusHistory && j.statusHistory.some(h => h.status === 'Interviewing'))
        ).length;
        const offers = jobs.filter(j => j.status === 'Offer').length;
        const rejected = jobs.filter(j => j.status === 'Rejected').length;
        const concluded = offers + rejected;
        const successRate = concluded > 0 ? Math.round((offers / concluded) * 100) : 0;

        return {
            total,
            dueFollowUps,
            interviewing,
            successRate,
            statusCounts: {
                Wishlist: jobs.filter(j => j.status === 'Wishlist').length,
                Applied: jobs.filter(j => j.status === 'Applied').length,
                Interviewing: jobs.filter(j => j.status === 'Interviewing').length,
                Offer: jobs.filter(j => j.status === 'Offer').length,
                Rejected: jobs.filter(j => j.status === 'Rejected').length,
            },
            upcomingTasks: jobs
                .filter(j => j.nextActionDate && !['Offer', 'Rejected'].includes(j.status))
                .sort((a, b) => new Date(a.nextActionDate) - new Date(b.nextActionDate))
                .slice(0, 3)
        };
    }, [jobs]);

    const stats = useMemo(() => [
        { label: 'Total jobs', value: String(statsData.total) },
        { label: 'Follow-ups due', value: String(statsData.dueFollowUps) },
        { label: 'Interviews', value: String(statsData.interviewing) },
        { label: 'Success rate', value: `${statsData.successRate}%` },
    ], [statsData]);

    return (
        <div className="max-w-[1500px] mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-knotic-text">
                        Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
                    </h1>
                    <p className="text-sm text-knotic-muted mt-1">
                        Here's an overview of your job search progress.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => navigate('/resume')} className="btn-secondary btn-sm">
                        Upload resume
                    </button>
                    <button onClick={() => navigate('/jobs')} className="btn-secondary btn-sm">
                        All jobs
                        <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* Stats strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-knotic-border rounded-xl border border-knotic-border overflow-hidden mb-12">
                {stats.map((stat) => (
                    <div key={stat.label} className="bg-knotic-bg px-6 py-5">
                        <p className="eyebrow mb-2">{stat.label}</p>
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 text-knotic-muted animate-spin" />
                        ) : (
                            <p className="text-3xl font-semibold tracking-tight tabular-nums text-knotic-text">{stat.value}</p>
                        )}
                    </div>
                ))}
            </div>

            {/* Empty state */}
            {!isLoading && jobs.length === 0 && (
                <div className="rounded-xl border border-dashed border-knotic-border py-16 px-8 text-center mb-12">
                    <h3 className="text-base font-medium text-knotic-text mb-2">No jobs tracked yet</h3>
                    <p className="text-sm text-knotic-muted max-w-md mx-auto mb-6 leading-relaxed">
                        Start by adding jobs you're interested in. We'll help you track applications and analyze your CV match.
                    </p>
                    <button onClick={() => navigate('/jobs')} className="btn-primary">
                        Add your first job
                    </button>
                </div>
            )}

            {/* Two column layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

                {/* LEFT: Recent jobs */}
                <div className="lg:col-span-8">
                    {!isLoading && jobs.length > 0 && (
                        <section>
                            <div className="flex items-center justify-between mb-3">
                                <h2 className="eyebrow">Recent jobs</h2>
                                <button
                                    onClick={() => navigate('/jobs')}
                                    className="text-[13px] text-knotic-muted hover:text-knotic-text transition-colors inline-flex items-center gap-1"
                                >
                                    View all <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                            <div className="divide-y divide-knotic-border -mx-2">
                                {jobs.slice(0, 6).map((job) => {
                                    const dot = statusStyles[job.status]?.dot || 'bg-knotic-muted';
                                    return (
                                        <div
                                            key={job._id}
                                            onClick={() => navigate(`/jobs/${job._id}`)}
                                            className="flex items-center justify-between gap-4 px-2 py-3.5 rounded-lg cursor-pointer hover:bg-knotic-subtle/60 transition-colors"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-knotic-text truncate">{job.company}</p>
                                                <p className="text-[13px] text-knotic-muted truncate">{job.position}</p>
                                            </div>
                                            <div className="flex items-center gap-5 shrink-0">
                                                {job.aiAnalysis?.score != null && (
                                                    <span className="text-[13px] font-medium tabular-nums text-knotic-text">
                                                        {job.aiAnalysis.score}%
                                                    </span>
                                                )}
                                                <span className="inline-flex items-center gap-2 text-[13px] text-knotic-muted w-24">
                                                    <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                                                    {job.status}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}
                </div>

                {/* RIGHT: Pipeline & reminders */}
                <div className="lg:col-span-4 space-y-10">

                    {/* Pipeline */}
                    <section>
                        <h2 className="eyebrow mb-4">Pipeline</h2>
                        <div className="space-y-3.5">
                            {Object.entries(statsData.statusCounts || {}).map(([status, count]) => {
                                const maxCount = Math.max(...Object.values(statsData.statusCounts), 1);
                                const percentage = (count / maxCount) * 100;
                                const dot = statusStyles[status]?.dot || 'bg-knotic-muted';

                                return (
                                    <div key={status}>
                                        <div className="flex items-center justify-between text-[13px] mb-1.5">
                                            <span className="inline-flex items-center gap-2 text-knotic-text">
                                                <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                                                {status}
                                            </span>
                                            <span className="tabular-nums text-knotic-muted">{count}</span>
                                        </div>
                                        <div className="h-1 bg-knotic-subtle rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-knotic-text/60 rounded-full transition-all duration-500"
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Reminders */}
                    <section>
                        <h2 className="eyebrow mb-4">Reminders</h2>
                        {statsData.upcomingTasks?.length > 0 ? (
                            <div className="divide-y divide-knotic-border">
                                {statsData.upcomingTasks.map((task) => (
                                    <div
                                        key={task._id}
                                        onClick={() => navigate(`/jobs/${task._id}`)}
                                        className="py-3.5 cursor-pointer group"
                                    >
                                        <div className="flex items-start gap-3">
                                            <CalendarClock className="w-4 h-4 text-knotic-muted mt-0.5 shrink-0" strokeWidth={1.75} />
                                            <div className="min-w-0 flex-1">
                                                <p className="text-[13px] font-medium text-knotic-text truncate group-hover:text-knotic-accent transition-colors">
                                                    {task.company}
                                                </p>
                                                <p className="text-xs text-knotic-muted truncate">
                                                    {task.nextActionNote || 'Follow up application'}
                                                </p>
                                                <p className="text-xs text-knotic-warning mt-1 tabular-nums">
                                                    Due {new Date(task.nextActionDate).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 py-2">
                                <CheckCircle2 className="w-4 h-4 text-knotic-success shrink-0" strokeWidth={1.75} />
                                <div>
                                    <p className="text-[13px] font-medium text-knotic-text">All caught up</p>
                                    <p className="text-xs text-knotic-muted">No due reminders or follow-ups.</p>
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

