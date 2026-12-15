import { ArrowDown, ArrowUp, Search } from 'lucide-react';

const STATUS_OPTIONS = ['Wishlist', 'Interested', 'Applied', 'Interviewing', 'Offer', 'Rejected'];

const JobsControls = ({
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    sortBy,
    sortOrder,
    toggleSort,
}) => {
    const SortIcon = sortOrder === 'asc' ? ArrowUp : ArrowDown;

    return (
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between mb-4">
            <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-knotic-muted pointer-events-none" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search company or position"
                        className="field !pl-9 !h-9 text-[13px]"
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filter by status"
                    className="field !h-9 !w-auto min-w-[140px] text-[13px]"
                >
                    <option value="">All statuses</option>
                    {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>{status}</option>
                    ))}
                </select>
            </div>

            <div className="flex items-center rounded-lg border border-knotic-border p-0.5 self-start">
                {[
                    { key: 'updatedAt', label: 'Date' },
                    { key: 'score', label: 'Match' },
                    { key: 'status', label: 'Status' },
                ].map(({ key, label }) => {
                    const active = sortBy === key;
                    return (
                        <button
                            key={key}
                            type="button"
                            onClick={() => toggleSort(key)}
                            className={`inline-flex items-center gap-1 px-3 h-7 text-[13px] rounded-md transition-colors ${active
                                ? 'bg-knotic-subtle text-knotic-text font-medium'
                                : 'text-knotic-muted hover:text-knotic-text'
                                }`}
                        >
                            {label}
                            {active && <SortIcon className="w-3 h-3" />}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default JobsControls;
