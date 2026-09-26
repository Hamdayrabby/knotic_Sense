import { motion } from 'framer-motion';

const MotionCircle = motion.circle;

const ScoreGauge = ({ score, label, color = 'text-knotic-text/70', size = 'md' }) => {
    const config = {
        sm: { width: 44, stroke: 3.5, text: 'text-[11px]' },
        md: { width: 100, stroke: 6, text: 'text-lg' },
        lg: { width: 150, stroke: 8, text: 'text-3xl' },
    };

    const { width, stroke, text } = config[size] || config.md;
    const radius = (width - stroke) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (score / 100) * circumference;

    return (
        <div className="flex flex-col items-center justify-center">
            <div className="relative" style={{ width, height: width }}>
                <svg className="w-full h-full transform -rotate-90">
                    <circle
                        cx={width / 2}
                        cy={width / 2}
                        r={radius}
                        stroke="currentColor"
                        strokeWidth={stroke}
                        fill="transparent"
                        className="text-knotic-subtle"
                        style={{ color: 'var(--knotic-border)' }}
                    />
                    <MotionCircle
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: offset }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        cx={width / 2}
                        cy={width / 2}
                        r={radius}
                        stroke="currentColor"
                        strokeWidth={stroke}
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeLinecap="round"
                        className={color}
                    />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className={`font-semibold tabular-nums text-knotic-text ${text}`}>
                        {Math.round(score)}%
                    </span>
                </div>
            </div>
            {label && (
                <span className="mt-2 text-xs text-knotic-muted text-center">
                    {label}
                </span>
            )}
        </div>
    );
};

export default ScoreGauge;
