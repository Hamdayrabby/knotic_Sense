import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import api from '../../services/api';
import AdminStats from '../../components/admin/AdminStats';

const AdminOverviewPage = () => {
    const [stats, setStats] = useState(null);
    const [statsLoading, setStatsLoading] = useState(true);

    const fetchStats = useCallback(async () => {
        setStatsLoading(true);
        try {
            const { data } = await api.get('/admin/stats');
            setStats(data.data);
        } catch (err) {
            console.error('Failed to fetch stats', err);
        } finally {
            setStatsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
                    <p className="text-knotic-muted text-sm mt-1">Platform metrics and usage trends</p>
                </div>
                <button onClick={fetchStats} className="btn-secondary btn-sm">
                    <RefreshCw size={13} className={statsLoading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            <AdminStats stats={stats} statsLoading={statsLoading} />
        </div>
    );
};

export default AdminOverviewPage;
