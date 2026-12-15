import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw } from 'lucide-react';
import api from '../../services/api';
import ActivityLogsTable from '../../components/admin/ActivityLogsTable';

const AdminActivityPage = () => {
    const [logs, setLogs] = useState([]);
    const [logsTotal, setLogsTotal] = useState(0);
    const [logsPage, setLogsPage] = useState(1);
    const [logsLimit, setLogsLimit] = useState(20);
    const [logsSearch, setLogsSearch] = useState('');
    const [logsAction, setLogsAction] = useState('');
    const [logsLoading, setLogsLoading] = useState(false);

    const searchDebounce = useRef(null);
    const logsSearchRef = useRef(logsSearch);
    logsSearchRef.current = logsSearch;

    const fetchLogs = useCallback(async (page = 1, search = '', action = '', limit = 20) => {
        setLogsLoading(true);
        try {
            const params = { page, limit };
            if (search.trim()) params.search = search.trim();
            if (action) params.action = action;

            const { data } = await api.get('/admin/activity', { params });
            setLogs(data.data);
            setLogsTotal(data.pagination.total);
            setLogsPage(page);
        } catch (err) {
            console.error('Failed to fetch logs', err);
        } finally {
            setLogsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLogs(1, logsSearchRef.current, logsAction, logsLimit);
    }, [fetchLogs, logsAction, logsLimit]);

    const handleSearchChange = (val) => {
        setLogsSearch(val);
        clearTimeout(searchDebounce.current);
        searchDebounce.current = setTimeout(
            () => fetchLogs(1, val, logsAction, logsLimit),
            350
        );
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Activity</h1>
                    <p className="text-knotic-muted text-sm mt-1">Audit trail of user and system events</p>
                </div>
                <button
                    onClick={() => fetchLogs(logsPage, logsSearch, logsAction, logsLimit)}
                    className="btn-secondary btn-sm"
                >
                    <RefreshCw size={13} className={logsLoading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            <ActivityLogsTable
                logs={logs}
                logsTotal={logsTotal}
                logsPage={logsPage}
                logsLimit={logsLimit}
                logsSearch={logsSearch}
                logsAction={logsAction}
                logsLoading={logsLoading}
                onSearchChange={handleSearchChange}
                onActionFilterChange={(val) => setLogsAction(val)}
                onPageChange={(p) => fetchLogs(p, logsSearch, logsAction, logsLimit)}
                onLimitChange={(newLimit) => setLogsLimit(newLimit)}
            />
        </div>
    );
};

export default AdminActivityPage;
