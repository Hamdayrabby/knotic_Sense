import { createElement } from 'react';
import useInView from '../../hooks/useInView';

const StepCard = ({ number, icon, title, description, delay }) => {
    const [ref, isInView] = useInView();

    return (
        <div
            ref={ref}
            className={`${isInView ? 'rise-in' : 'opacity-0'}`}
            style={{ animationDelay: `${delay}ms` }}
        >
            <div className="flex items-center gap-3 mb-4">
                <span className="text-xs font-medium text-knotic-muted tabular-nums">
                    {String(number).padStart(2, '0')}
                </span>
                <span className="h-px flex-1 bg-knotic-border" />
                {createElement(icon, { className: 'w-4 h-4 text-knotic-muted', strokeWidth: 1.5 })}
            </div>
            <h3 className="text-[15px] font-semibold text-knotic-text mb-2">{title}</h3>
            <p className="text-sm text-knotic-muted leading-relaxed">{description}</p>
        </div>
    );
};

export default StepCard;
