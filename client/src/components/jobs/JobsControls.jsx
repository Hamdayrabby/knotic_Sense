import { Search } from 'lucide-react';

const JobsControls = ({ searchQuery, setSearchQuery, sortBy, toggleSort }) => {
    return (
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between mb-4">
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

            <div className="flex items-center rounded-lg border border-knotic-border p-0.5 self-start">
                {[
                    { key: 'updatedAt', label: 'Date' },
                    { key: 'score', label: 'Match' },
                    { key: 'status', label: 'Status' },
                ].map(({ key, label }) => (
                    <button
                        key={key}
                        onClick={() => toggleSort(key)}
                        className={`px-3 h-7 text-[13px] rounded-md transition-colors ${sortBy === key
                            ? 'bg-knotic-subtle text-knotic-text font-medium'
                            : 'text-knotic-muted hover:text-knotic-text'
                            }`}
                    >
                        {label}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default JobsControls;
