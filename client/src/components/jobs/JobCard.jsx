import { Calendar, Trash2 } from 'lucide-react';
import StatusDropdown from './StatusDropdown';

const JobCard = ({ job, navigate, handleStatusChange, setDeleteTarget, formatDate }) => {
    return (
        <div
            onClick={() => navigate(`/jobs/${job._id}`)}
            className="bg-knotic-card border border-knotic-border rounded-xl p-4 cursor-pointer hover:bg-knotic-subtle/40 transition-colors"
        >
            <div className="flex justify-between items-start gap-3">
                <div className="min-w-0">
                    <h3 className="text-[15px] font-medium text-knotic-text truncate">{job.company}</h3>
                    <p className="text-sm text-knotic-muted truncate mt-0.5">{job.position}</p>
                </div>
                <StatusDropdown
                    currentStatus={job.status}
                    onStatusChange={(status) => handleStatusChange(job._id, status)}
                    onClick={(e) => e.stopPropagation()}
                />
            </div>

            <div className="flex items-center justify-between border-t border-knotic-border mt-3.5 pt-3">
                <div className="flex items-center gap-1.5 text-xs text-knotic-muted tabular-nums">
                    <Calendar className="w-3.5 h-3.5" strokeWidth={1.75} />
                    {formatDate(job.appliedDate || job.createdAt)}
                </div>
                <div className="flex items-center gap-3">
                    {job.aiAnalysis?.score != null && job.aiAnalysis.score !== '' && (
                        <span className={`text-sm font-medium tabular-nums ${job.aiAnalysis.score >= 85 ? 'text-emerald-600 dark:text-emerald-400' :
                            job.aiAnalysis.score >= 60 ? 'text-amber-600 dark:text-amber-400' : 'text-red-500'
                            }`}>
                            {job.aiAnalysis.score}%
                        </span>
                    )}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(job._id);
                        }}
                        className="p-1.5 -mr-1.5 rounded-md text-knotic-muted/70 hover:text-knotic-error transition-colors"
                        title="Delete job"
                    >
                        <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default JobCard;
