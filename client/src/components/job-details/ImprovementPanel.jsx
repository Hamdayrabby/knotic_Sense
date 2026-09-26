import { AlertTriangle, Star } from 'lucide-react';

const ImprovementPanel = ({ analysis }) => {
    if (!analysis) return null;

    const { roboticFlag, roboticAdvice, improvements, starRating, reasoning } = analysis;

    return (
        <div className="space-y-7">
            {/* Robotic tone warning */}
            {roboticFlag && (
                <div className="p-4 rounded-lg bg-knotic-warning/[0.07] border border-knotic-warning/25">
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="w-4 h-4 text-knotic-warning mt-0.5 shrink-0" strokeWidth={1.75} />
                        <div>
                            <h4 className="text-[13px] font-semibold text-knotic-warning mb-1">Humanize your resume</h4>
                            <p className="text-[13px] leading-relaxed text-knotic-text/80">
                                {roboticAdvice || "Your resume sounds a bit too formal or generated. Try using more natural language to pass human review."}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* AI assessment */}
            <div>
                <div className="flex items-center justify-between mb-3">
                    <h4 className="text-[13px] font-medium text-knotic-text">AI assessment</h4>
                    <div className="flex gap-1" title={`${starRating}/5`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                                key={star}
                                className={`w-3.5 h-3.5 ${star <= starRating
                                    ? 'fill-knotic-warning/80 text-knotic-warning/80'
                                    : 'text-knotic-border'
                                    }`}
                            />
                        ))}
                    </div>
                </div>
                {reasoning && (
                    <p className="text-[13px] leading-relaxed text-knotic-muted border-l-2 border-knotic-border pl-3.5 py-0.5">
                        {reasoning}
                    </p>
                )}
            </div>

            {/* Priorities */}
            <div>
                <h4 className="text-[13px] font-medium text-knotic-text mb-3">Top priorities</h4>
                <ul className="space-y-2.5">
                    {improvements && improvements.length > 0 ? (
                        improvements.slice(0, 3).map((tip, idx) => (
                            <li key={idx} className="flex gap-3 text-[13px] leading-relaxed text-knotic-muted py-2.5 px-3 rounded-lg border border-knotic-border bg-knotic-card">
                                <span className="shrink-0 w-5 h-5 rounded-full bg-knotic-subtle flex items-center justify-center text-[11px] font-medium tabular-nums text-knotic-text mt-px">
                                    {idx + 1}
                                </span>
                                <span>{tip}</span>
                            </li>
                        ))
                    ) : (
                        <li className="text-[13px] text-knotic-muted">No specific improvements found.</li>
                    )}
                </ul>
            </div>
        </div>
    );
};

export default ImprovementPanel;
