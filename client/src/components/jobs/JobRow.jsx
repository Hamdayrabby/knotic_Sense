import { Trash2, Loader2 } from 'lucide-react';
import StatusDropdown from './StatusDropdown';

const JobRow = ({ job, navigate, handleStatusChange, handleAnalyze, analyzingIds, setDeleteTarget, formatDate }) => {
    const isAnalyzing = analyzingIds.has(job._id);

    return (
        <tr
            onClick={() => navigate(`/jobs/${job._id}`)}
            className="border-b border-knotic-border last:border-b-0 hover:cursor-pointer hover:bg-knotic-subtle/50 transition-colors"
        >
            {/* Company & role */}
            <td className="px-5 py-3.5">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-knotic-text truncate">{job.company}</p>
                    <p className="text-[13px] text-knotic-muted truncate">{job.position}</p>
                </div>
            </td>

            {/* Date */}
            <td className="px-5 py-3.5 text-[13px] text-knotic-muted whitespace-nowrap tabular-nums">
                {formatDate(job.appliedDate || job.createdAt)}
            </td>

            {/* Status */}
            <td className="px-5 py-3.5">
                <StatusDropdown
                    currentStatus={job.status}
                    onStatusChange={(status) => handleStatusChange(job._id, status)}
                    onClick={(e) => e.stopPropagation()}
                />
            </td>

            {/* Match score */}
            <td className="px-5 py-3.5 text-center">
                {job.aiAnalysis?.score != null && job.aiAnalysis.score !== '' ? (
                    <span className={`text-sm font-medium tabular-nums ${job.aiAnalysis.score >= 85 ? 'text-emerald-600 dark:text-emerald-400' :
                        job.aiAnalysis.score >= 60 ? 'text-amber-600 dark:text-amber-400' : 'text-red-500'
                        }`}>
                        {job.aiAnalysis.score}%
                    </span>
                ) : (
                    <button
                        onClick={(e) => handleAnalyze(e, job)}
                        disabled={isAnalyzing}
                        className="btn-ghost btn-sm !h-7 !px-2.5 border border-knotic-border"
                    >
                        {isAnalyzing ? (
                            <>
                                <Loader2 className="w-3 h-3 animate-spin" />
                                Analyzing
                            </>
                        ) : (
                            'Analyze'
                        )}
                    </button>
                )}
            </td>

            {/* Actions */}
            <td className="px-3 py-3.5">
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(job._id);
                    }}
                    className="p-1.5 rounded-md text-knotic-muted/70 hover:text-knotic-error hover:bg-knotic-error/[0.07] transition-colors"
                    title="Delete job"
                >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                </button>
            </td>
        </tr>
    );
};

export default JobRow;
