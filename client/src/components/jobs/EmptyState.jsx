import { Plus, Briefcase } from 'lucide-react';

const EmptyState = ({ onAddJob }) => {
    return (
        <div className="rounded-xl border border-dashed border-knotic-border py-20 px-6 flex flex-col items-center justify-center text-center">
            <div className="w-11 h-11 rounded-lg bg-knotic-subtle flex items-center justify-center mb-5">
                <Briefcase className="w-5 h-5 text-knotic-muted" strokeWidth={1.5} />
            </div>

            <h3 className="text-base font-medium text-knotic-text mb-2">No jobs tracked yet</h3>
            <p className="text-sm text-knotic-muted max-w-sm mb-7 leading-relaxed">
                Start by adding jobs you're interested in. We'll help you track applications and analyze your CV match.
            </p>

            <button onClick={onAddJob} className="btn-primary">
                <Plus className="w-4 h-4" />
                Add your first job
            </button>
        </div>
    );
};

export default EmptyState;
