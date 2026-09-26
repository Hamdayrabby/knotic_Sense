import { Check } from 'lucide-react';

const KeywordChips = ({ matched = [], missing = [] }) => {
    return (
        <div className="space-y-7">
            {/* Matched */}
            <div>
                <p className="text-[13px] font-medium text-knotic-text mb-3">
                    Matched <span className="text-knotic-muted tabular-nums">({matched.length})</span>
                </p>
                <div className="flex flex-wrap gap-2">
                    {matched.length > 0 ? (
                        matched.map((item, idx) => (
                            <span
                                key={idx}
                                title={item.proofQuote ? `Found: "${item.proofQuote}"` : 'Found in resume'}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-knotic-subtle text-xs text-knotic-text"
                            >
                                {item.keyword || item}
                                <Check className="w-3 h-3 text-knotic-success" strokeWidth={2.5} />
                            </span>
                        ))
                    ) : (
                        <span className="text-[13px] text-knotic-muted">No keywords matched yet.</span>
                    )}
                </div>
            </div>

            {/* Missing */}
            <div>
                <p className="text-[13px] font-medium text-knotic-text mb-3">
                    Missing <span className="text-knotic-muted tabular-nums">({missing.length})</span>
                </p>
                <div className="flex flex-wrap gap-2">
                    {missing.length > 0 ? (
                        missing.map((keyword, idx) => (
                            <span
                                key={idx}
                                className="px-2.5 py-1 rounded-md border border-dashed border-knotic-warning/50 text-xs text-knotic-warning"
                            >
                                {keyword}
                            </span>
                        ))
                    ) : (
                        <span className="text-[13px] text-knotic-muted">No missing keywords — nice work.</span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default KeywordChips;
