import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme';
import {
    LayoutDashboard,
    Briefcase,
    FileText,
    LogOut,
    Shield,
    Settings,
    X,
    Sun,
    Moon,
    PanelLeftClose,
    PanelLeftOpen
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose, isCollapsed = false, onToggleCollapse }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [theme, setTheme] = useTheme();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Single-button theme toggle: switches to the opposite of the resolved theme
    const resolvedTheme =
        theme === 'system'
            ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
            : theme;
    const toggleTheme = () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
    const ThemeIcon = resolvedTheme === 'dark' ? Sun : Moon;
    const themeLabel = resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

    const navItems = [
        { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/jobs', icon: Briefcase, label: 'Jobs' },
        { to: '/resume', icon: FileText, label: 'Resume' },
        { to: '/settings', icon: Settings, label: 'Settings' }
    ];

    if (user?.role === 'admin') {
        navItems.push({ to: '/admin', icon: Shield, label: 'Admin' });
    }

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/40 z-40 md:hidden fade-in"
                    onClick={onClose}
                />
            )}

            <aside
                className={`fixed left-0 top-0 h-screen bg-knotic-bg border-r border-knotic-border flex flex-col transition-all duration-300 z-50
                ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
                ${isCollapsed ? 'md:w-[68px]' : 'md:w-60'} w-60`}
            >
                {/* Header */}
                <div className={`h-16 flex items-center shrink-0 border-b border-knotic-border ${isCollapsed ? 'md:justify-center md:px-0 justify-between px-5' : 'justify-between px-5'}`}>
                    <div className={`flex items-center ${isCollapsed ? 'md:gap-0 gap-2.5' : 'gap-2.5'}`}>
                        <span
                            className="w-6 h-6 rounded-md bg-knotic-text text-knotic-bg flex items-center justify-center text-[13px] font-bold shrink-0"
                            title="Knotic Sense"
                        >
                            K
                        </span>
                        <span className={`text-[15px] font-semibold tracking-tight text-knotic-text whitespace-nowrap ${isCollapsed ? 'md:hidden' : ''}`}>
                            Knotic Sense
                        </span>
                    </div>

                    {/* Close (mobile) */}
                    <button
                        onClick={onClose}
                        className="md:hidden p-1.5 rounded-md text-knotic-muted hover:text-knotic-text hover:bg-knotic-subtle"
                        aria-label="Close menu"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className={`flex-1 pt-3 overflow-y-auto overflow-x-hidden ${isCollapsed ? 'md:px-2.5 px-3' : 'px-3'}`}>
                    <p className={`eyebrow px-2 mb-2 ${isCollapsed ? 'md:hidden' : ''}`}>Workspace</p>
                    <ul className="space-y-0.5">
                        {navItems.map((item) => (
                            <li key={item.to}>
                                <NavLink
                                    to={item.to}
                                    onClick={() => onClose && onClose()}
                                    title={isCollapsed ? item.label : undefined}
                                    className={({ isActive }) =>
                                        `flex items-center rounded-md transition-colors duration-150 ${isCollapsed
                                            ? 'md:justify-center md:h-9 justify-start gap-2.5 px-2.5 h-9'
                                            : 'gap-2.5 px-2.5 h-9'
                                        } ${isActive
                                            ? 'bg-knotic-subtle text-knotic-text font-medium'
                                            : 'text-knotic-muted hover:text-knotic-text hover:bg-knotic-subtle/60'
                                        }`
                                    }
                                >
                                    <item.icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                                    <span className={`text-sm whitespace-nowrap ${isCollapsed ? 'md:hidden' : ''}`}>{item.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Bottom section */}
                <div className={`p-3 border-t border-knotic-border space-y-0.5 shrink-0 ${isCollapsed ? 'md:px-2' : ''}`}>
                    {/* Collapse toggle */}
                    <button
                        onClick={onToggleCollapse}
                        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                        className={`w-full hidden md:flex items-center rounded-md text-knotic-muted hover:text-knotic-text hover:bg-knotic-subtle transition-colors duration-150 ${isCollapsed
                            ? 'justify-center h-9'
                            : 'gap-2.5 px-2.5 h-9'
                            }`}
                    >
                        {isCollapsed
                            ? <PanelLeftOpen className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                            : (
                                <>
                                    <PanelLeftClose className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                                    <span className="text-sm">Collapse</span>
                                </>
                            )}
                    </button>

                    {/* Theme toggle — single button */}
                    <button
                        onClick={toggleTheme}
                        title={themeLabel}
                        aria-label={themeLabel}
                        className={`w-full flex items-center rounded-md text-knotic-muted hover:text-knotic-text hover:bg-knotic-subtle transition-colors duration-150 ${isCollapsed
                            ? 'md:justify-center md:h-9 justify-start gap-2.5 px-2.5 h-9'
                            : 'gap-2.5 px-2.5 h-9'
                            }`}
                    >
                        <ThemeIcon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                        <span className={`text-sm ${isCollapsed ? 'md:hidden' : ''}`}>
                            {resolvedTheme === 'dark' ? 'Light mode' : 'Dark mode'}
                        </span>
                    </button>

                    {/* User */}
                    <div
                        className={`flex items-center gap-2.5 px-2 py-1.5 ${isCollapsed ? 'md:justify-center md:px-0' : ''}`}
                        title={isCollapsed ? (user?.name || '') : undefined}
                    >
                        <span className="w-7 h-7 rounded-full bg-knotic-subtle text-knotic-text flex items-center justify-center text-xs font-semibold shrink-0">
                            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                        </span>
                        <p className={`text-[13px] font-medium text-knotic-text truncate leading-tight ${isCollapsed ? 'md:hidden' : ''}`}>
                            {user?.name}
                        </p>
                    </div>

                    {/* Logout */}
                    <button
                        onClick={handleLogout}
                        title="Log out"
                        className={`w-full flex items-center rounded-md text-knotic-muted hover:text-knotic-error hover:bg-knotic-error/[0.06] transition-colors duration-150 ${isCollapsed
                            ? 'md:justify-center md:h-9 justify-start gap-2.5 px-2.5 h-9'
                            : 'gap-2.5 px-2.5 h-9'
                            }`}
                    >
                        <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                        <span className={`text-sm ${isCollapsed ? 'md:hidden' : ''}`}>Log out</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
