import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, Shield } from 'lucide-react';
import AdminSidebar from './AdminSidebar';

const AdminLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(
        () => localStorage.getItem('knotic-admin-sidebar-collapsed') === 'true'
    );

    const toggleCollapse = () => {
        setIsCollapsed((prev) => {
            localStorage.setItem('knotic-admin-sidebar-collapsed', String(!prev));
            return !prev;
        });
    };

    return (
        <div className="min-h-screen bg-knotic-bg flex flex-col md:block">
            {/* Mobile header */}
            <header className="md:hidden flex items-center gap-3 px-4 h-14 border-b border-knotic-border bg-knotic-bg sticky top-0 z-30">
                <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="p-1.5 -ml-1.5 rounded-md text-knotic-muted hover:text-knotic-text hover:bg-knotic-subtle"
                    aria-label="Open menu"
                >
                    <Menu className="w-5 h-5" strokeWidth={1.75} />
                </button>
                <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-knotic-accent text-white flex items-center justify-center">
                        <Shield className="w-3 h-3" strokeWidth={2} />
                    </span>
                    <span className="text-sm font-semibold tracking-tight text-knotic-text">Knotic Admin</span>
                </div>
            </header>

            {/* Admin Sidebar */}
            <AdminSidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                isCollapsed={isCollapsed}
                onToggleCollapse={toggleCollapse}
            />

            {/* Main content */}
            <main className={`flex-1 min-h-screen px-4 py-6 md:px-8 md:py-8 transition-[margin] duration-300 ${isCollapsed ? 'md:ml-[68px]' : 'md:ml-60'}`}>
                <div className="max-w-[1500px] mx-auto text-knotic-text">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
