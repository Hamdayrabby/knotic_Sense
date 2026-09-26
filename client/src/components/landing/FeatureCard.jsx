import { createElement } from 'react';
import useInView from '../../hooks/useInView';

const FeatureCard = ({ icon, title, description, delay }) => {
    const [ref, isInView] = useInView();

    return (
        <div
            ref={ref}
            className={`h-full p-8 ${isInView ? 'rise-in' : 'opacity-0'}`}
            style={{ animationDelay: `${delay}ms` }}
        >
            <div className="text-knotic-text mb-5">
                {createElement(icon, { className: 'w-5 h-5', strokeWidth: 1.5 })}
            </div>
            <h3 className="text-[15px] font-semibold text-knotic-text mb-2">{title}</h3>
            <p className="text-sm text-knotic-muted leading-relaxed">{description}</p>
        </div>
    );
};

export default FeatureCard;
