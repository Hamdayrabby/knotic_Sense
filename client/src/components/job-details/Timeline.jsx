import { motion } from 'framer-motion';
import { format } from 'date-fns';

const MotionDiv = motion.div;

const statusColors = {
    Interested: 'bg-blue-500',
    Applied: 'bg-indigo-500',
    Interviewing: 'bg-amber-500',
    Offer: 'bg-emerald-500',
    Rejected: 'bg-red-400',
};

const Timeline = ({ history = [] }) => {
    const sortedHistory = [...history].sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt));

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.06 }
        }
    };

    const item = {
        hidden: { y: 6, opacity: 0 },
        show: { y: 0, opacity: 1 }
    };

    if (history.length === 0) {
        return <p className="text-[13px] text-knotic-muted">No activity yet.</p>;
    }

    return (
        <MotionDiv
            variants={container}
            initial="hidden"
            animate="show"
            className="relative pl-5 border-l border-knotic-border space-y-6"
        >
            {sortedHistory.map((entry, index) => {
                const dot = statusColors[entry.status] || 'bg-knotic-muted';

                return (
                    <MotionDiv key={index} variants={item} className="relative last:pb-0">
                        <span className={`absolute -left-[23.5px] top-[7px] w-2 h-2 rounded-full ${dot}`} />

                        <div>
                            <p className="text-sm font-medium text-knotic-text leading-none">{entry.status}</p>
                            <p className="text-xs text-knotic-muted mt-1.5 tabular-nums">
                                {format(new Date(entry.changedAt), 'PP p')}
                            </p>
                            {entry.note && (
                                <p className="mt-2 text-[13px] text-knotic-muted leading-relaxed">
                                    {entry.note}
                                </p>
                            )}
                        </div>
                    </MotionDiv>
                );
            })}
        </MotionDiv>
    );
};

export default Timeline;
