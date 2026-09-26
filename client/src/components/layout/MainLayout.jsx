import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, MailWarning, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Sidebar from './Sidebar';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const MainLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(() => localStorage.getItem('knotic-sidebar-collapsed') === 'true');
    const [bannerDismissed, setBannerDismissed] = useState(false);
    const { user } = useAuth();

    const toggleCollapse = () => {
        setIsCollapsed((prev) => {
            localStorage.setItem('knotic-sidebar-collapsed', String(!prev));
            return !prev;
        });
    };

    const handleResendVerification = async () => {
        try {
            const { data } = await api.post('/user/resend-verification');
            toast.success(data.message || 'Verification link sent');
        } catch (err) {
            // 429 = already sent recently — the server message explains it
            if (err.response?.status === 429) {
                toast(err.response.data.message, { icon: '📧' });
            } else {
                toast.error(err.response?.data?.message || 'Failed to send verification email');
            }
        }
    };

    const showVerifyBanner = user && user.isVerified === false && !bannerDismissed;

    return (
        <div className="min-h-screen bg-knotic-bg flex flex-col md:block">
            {/* Mobile header */}
            <header className="md:hidden flex items-center gap-3 px-4 h-14 border-b border-knotic-border bg-knotic-bg sticky top-0 z-30">
                <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="p-1.5 -ml-1.5 rounded-md text-knotic-muted hover:text-knotic-text hover:bg-knotic-subtle"
                >
                    <Menu className="w-5 h-5" strokeWidth={1.75} />
                </button>
                <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-knotic-text text-knotic-bg flex items-center justify-center text-[11px] font-bold">K</span>
                    <span className="text-sm font-semibold tracking-tight text-knotic-text">Knotic Sense</span>
                </div>
            </header>

            {/* Sidebar */}
            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                isCollapsed={isCollapsed}
                onToggleCollapse={toggleCollapse}
            />

            {/* Main content */}
            <main className={`flex-1 min-h-screen px-4 py-6 md:px-8 md:py-8 transition-[margin] duration-300 ${isCollapsed ? 'md:ml-[68px]' : 'md:ml-60'}`}>
                {/* Email verification banner (soft gate) */}
                {showVerifyBanner && (
                    <div className="max-w-[1500px] mx-auto mb-6 flex items-center gap-3 px-4 py-3 rounded-lg border border-knotic-warning/30 bg-knotic-warning/[0.07]">
                        <MailWarning className="w-4 h-4 text-knotic-warning shrink-0" strokeWidth={1.75} />
                        <p className="text-[13px] text-knotic-text flex-1">
                            Please verify your email address to secure your account.
                        </p>
                        <button
                            onClick={handleResendVerification}
                            className="text-[13px] font-medium text-knotic-accent hover:underline shrink-0"
                        >
                            Resend link
                        </button>
                        <button
                            onClick={() => setBannerDismissed(true)}
                            className="p-1 rounded-md text-knotic-muted hover:text-knotic-text hover:bg-knotic-subtle shrink-0"
                            aria-label="Dismiss"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                )}
                <Outlet />
            </main>
        </div>
    );
};

export default MainLayout;
