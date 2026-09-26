import { X, Eye, FileText } from 'lucide-react';

const ResumeHistory = ({ resumeHistory, resumeData, handleSelectResume, handleDeleteResume }) => {
    return (
        <section>
            <div className="flex items-center justify-between mb-3">
                <h3 className="eyebrow">History</h3>
                <span className="text-xs text-knotic-muted tabular-nums">
                    {resumeHistory.length} {resumeHistory.length === 1 ? 'CV' : 'CVs'}
                </span>
            </div>

            {resumeHistory.length === 0 ? (
                <p className="text-[13px] text-knotic-muted">No history yet.</p>
            ) : (
                <div className="max-h-[320px] overflow-y-auto rounded-lg border border-knotic-border bg-knotic-card divide-y divide-knotic-border">
                    {[...resumeHistory].reverse().map((resume) => {
                        const isSelected = JSON.stringify(resumeData) === JSON.stringify(resume.structured);
                        return (
                            <div
                                key={resume._id}
                                onClick={() => handleSelectResume(resume)}
                                className={`group flex items-center justify-between gap-2 px-3 py-2.5 cursor-pointer transition-colors ${isSelected
                                    ? 'bg-knotic-subtle'
                                    : 'hover:bg-knotic-subtle/50'
                                    }`}
                            >
                                <div className="min-w-0 flex items-center gap-2.5">
                                    <FileText
                                        className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-knotic-accent' : 'text-knotic-muted/60'}`}
                                        strokeWidth={1.75}
                                    />
                                    <div className="min-w-0">
                                        <p className={`text-[13px] font-medium truncate leading-tight ${isSelected ? 'text-knotic-text' : 'text-knotic-text/90'}`} title={resume.fileName}>
                                            {resume.fileName}
                                        </p>
                                        <p className="text-xs text-knotic-muted mt-0.5 tabular-nums">
                                            {new Date(resume.uploadedAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleSelectResume(resume);
                                        }}
                                        className="p-1.5 text-knotic-muted hover:text-knotic-text transition-colors"
                                        title="View details & score"
                                    >
                                        <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                                    </button>
                                    <button
                                        onClick={(e) => handleDeleteResume(resume._id, e)}
                                        className="p-1.5 text-knotic-muted hover:text-knotic-error transition-colors"
                                        title="Delete"
                                    >
                                        <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
};

export default ResumeHistory;
