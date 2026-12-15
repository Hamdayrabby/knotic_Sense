import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import UsersTable from '../../components/admin/UsersTable';
import EmailUserModal from '../../components/admin/EmailUserModal';

const AdminUsersPage = () => {
    const [users, setUsers] = useState([]);
    const [usersTotal, setUsersTotal] = useState(0);
    const [usersPage, setUsersPage] = useState(1);
    const [usersLimit, setUsersLimit] = useState(15);
    const [usersSearch, setUsersSearch] = useState('');
    const [usersRole, setUsersRole] = useState('');
    const [usersSuspended, setUsersSuspended] = useState('');
    const [usersLoading, setUsersLoading] = useState(false);
    const [emailTarget, setEmailTarget] = useState(null);
    const [actionLoading, setActionLoading] = useState('');

    const searchDebounce = useRef(null);
    const usersSearchRef = useRef(usersSearch);
    usersSearchRef.current = usersSearch;

    const fetchUsers = useCallback(async (page = 1, search = '', role = '', suspended = '', limit = 15) => {
        setUsersLoading(true);
        try {
            const { data } = await api.get('/admin/users', {
                params: { page, limit, search, role, suspended },
            });
            setUsers(data.data);
            setUsersTotal(data.pagination.total);
            setUsersPage(page);
        } catch (err) {
            console.error('Failed to fetch users', err);
        } finally {
            setUsersLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers(1, usersSearchRef.current, usersRole, usersSuspended, usersLimit);
    }, [fetchUsers, usersRole, usersSuspended, usersLimit]);

    const handleUserSearch = (val) => {
        setUsersSearch(val);
        clearTimeout(searchDebounce.current);
        searchDebounce.current = setTimeout(
            () => fetchUsers(1, val, usersRole, usersSuspended, usersLimit),
            350
        );
    };

    const handleRoleChange = async (userId, newRole) => {
        setActionLoading(userId + '_role');
        try {
            await api.patch(`/admin/users/${userId}/role`, { role: newRole });
            setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u)));
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update role');
        } finally {
            setActionLoading('');
        }
    };

    const handleToggleSuspend = async (userId) => {
        setActionLoading(userId + '_suspend');
        try {
            const { data } = await api.patch(`/admin/users/${userId}/suspend`);
            setUsers((prev) =>
                prev.map((u) => (u._id === userId ? { ...u, isSuspended: data.data.isSuspended } : u))
            );
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to toggle suspension');
        } finally {
            setActionLoading('');
        }
    };

    const handleDeleteUser = async (userId) => {
        setActionLoading(userId + '_delete');
        try {
            await api.delete(`/admin/users/${userId}`);
            const nextPage = users.length === 1 && usersPage > 1 ? usersPage - 1 : usersPage;
            await fetchUsers(nextPage, usersSearch, usersRole, usersSuspended, usersLimit);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete user');
            throw err;
        } finally {
            setActionLoading('');
        }
    };

    const handleExport = () => {
        const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        window.open(`${baseURL}/admin/export/users`, '_blank');
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
                    <p className="text-knotic-muted text-sm mt-1">Manage accounts, roles, and access</p>
                </div>
                <button
                    onClick={() => fetchUsers(usersPage, usersSearch, usersRole, usersSuspended, usersLimit)}
                    className="btn-secondary btn-sm"
                >
                    <RefreshCw size={13} className={usersLoading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            <UsersTable
                users={users}
                usersTotal={usersTotal}
                usersPage={usersPage}
                usersLimit={usersLimit}
                usersSearch={usersSearch}
                usersRole={usersRole}
                usersSuspended={usersSuspended}
                usersLoading={usersLoading}
                actionLoading={actionLoading}
                onSearchChange={handleUserSearch}
                onRoleFilterChange={(val) => {
                    setUsersRole(val);
                }}
                onSuspendedFilterChange={(val) => {
                    setUsersSuspended(val);
                }}
                onPageChange={(p) => fetchUsers(p, usersSearch, usersRole, usersSuspended, usersLimit)}
                onLimitChange={(newLimit) => setUsersLimit(newLimit)}
                onExport={handleExport}
                onEmailUser={setEmailTarget}
                onRoleChange={handleRoleChange}
                onToggleSuspend={handleToggleSuspend}
                onDeleteUser={handleDeleteUser}
            />

            {emailTarget && (
                <EmailUserModal user={emailTarget} onClose={() => setEmailTarget(null)} />
            )}
        </div>
    );
};

export default AdminUsersPage;
