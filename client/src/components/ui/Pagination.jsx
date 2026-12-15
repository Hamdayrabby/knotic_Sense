import { ChevronLeft, ChevronRight } from 'lucide-react';

const DEFAULT_PAGE_SIZES = [10, 15, 25, 50];

const Pagination = ({
    page,
    total,
    limit,
    onPage,
    onLimitChange,
    pageSizeOptions = DEFAULT_PAGE_SIZES,
}) => {
    if (!total || total <= 0) return null;

    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit + 1;
    const end = Math.min(page * limit, total);

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 text-[13px] text-knotic-muted">
            <div className="flex items-center gap-3">
                <span className="tabular-nums">
                    {start}–{end} of {Number(total).toLocaleString()}
                </span>
                {onLimitChange && (
                    <label className="inline-flex items-center gap-1.5">
                        <span className="text-xs">Rows:</span>
                        <select
                            value={limit}
                            onChange={(e) => onLimitChange(Number(e.target.value))}
                            aria-label="Rows per page"
                            className="h-7 px-2 rounded-md border border-knotic-border bg-knotic-bg text-knotic-text text-xs"
                        >
                            {pageSizeOptions.map((size) => (
                                <option key={size} value={size}>{size}</option>
                            ))}
                        </select>
                    </label>
                )}
            </div>

            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => onPage(page - 1)}
                    aria-label="Previous page"
                    className="inline-flex items-center gap-1 px-2.5 h-8 rounded-md border border-knotic-border hover:bg-knotic-subtle hover:text-knotic-text disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-xs font-medium"
                >
                    <ChevronLeft size={14} />
                    Previous
                </button>
                <span className="px-2 tabular-nums text-xs">{page} / {totalPages}</span>
                <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => onPage(page + 1)}
                    aria-label="Next page"
                    className="inline-flex items-center gap-1 px-2.5 h-8 rounded-md border border-knotic-border hover:bg-knotic-subtle hover:text-knotic-text disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-xs font-medium"
                >
                    Next
                    <ChevronRight size={14} />
                </button>
            </div>
        </div>
    );
};

export default Pagination;
