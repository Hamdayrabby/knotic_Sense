import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';
import statusConfig from './statusConfig';

const statuses = ['Interested', 'Applied', 'Interviewing', 'Offer', 'Rejected'];

const StatusDropdown = ({ currentStatus, onStatusChange, disabled = false, onClick }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [coords, setCoords] = useState({ top: 0, left: 0 });
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (isOpen && dropdownRef.current) {
            const rect = dropdownRef.current.getBoundingClientRect();
            setCoords({
                top: rect.bottom + 6,
                left: rect.left
            });
        }
    }, [isOpen]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target) && !e.target.closest('.status-dropdown-menu')) {
                setIsOpen(false);
            }
        };

        const handleScroll = () => {
            if (isOpen) setIsOpen(false);
        };

        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('scroll', handleScroll, true);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('scroll', handleScroll, true);
        };
    }, [isOpen]);

    const handleSelect = (status) => {
        if (status !== currentStatus) {
            onStatusChange(status);
        }
        setIsOpen(false);
    };

    const config = statusConfig[currentStatus] || statusConfig.Interested;

    return (
        <div className="relative inline-block" ref={dropdownRef} onClick={onClick}>
            <button
                onClick={() => !disabled && setIsOpen(!isOpen)}
                disabled={disabled}
                className={`inline-flex items-center gap-2 px-2.5 h-7 rounded-md text-[13px] font-medium transition-colors ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-knotic-subtle'
                    }`}
            >
                <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                <span className={config.text}>{currentStatus}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-knotic-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && createPortal(
                <div
                    className="status-dropdown-menu fixed w-44 bg-knotic-card border border-knotic-border rounded-lg shadow-lg z-[9999] overflow-hidden overlay-in py-1"
                    style={{ top: coords.top, left: coords.left }}
                >
                    {statuses.map((status) => {
                        const statusConf = statusConfig[status];
                        const isSelected = status === currentStatus;

                        return (
                            <button
                                key={status}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleSelect(status);
                                }}
                                className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-[13px] transition-colors ${isSelected
                                    ? 'text-knotic-text'
                                    : 'text-knotic-muted hover:text-knotic-text hover:bg-knotic-subtle'
                                    }`}
                            >
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusConf.dot}`} />
                                <span className="flex-1">{status}</span>
                                {isSelected && <Check className="w-3.5 h-3.5 text-knotic-accent" strokeWidth={2} />}
                            </button>
                        );
                    })}
                </div>,
                document.body
            )}
        </div>
    );
};

export default StatusDropdown;
