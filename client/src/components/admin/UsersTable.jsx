import { useState } from 'react';
import {
  Search, Download, Mail, Shield, ShieldOff, Trash2,
  ChevronLeft, ChevronRight
} from 'lucide-react';

const fmt = (n) => (n == null ? '—' : Number(n).toLocaleString());
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '—');

const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse bg-knotic-subtle rounded ${className}`} />
);

const Pagination = ({ page, total, limit, onPage }) => {
  const totalPages = Math.ceil(total / limit);
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between mt-4 text-[13px] text-knotic-muted">
      <span className="tabular-nums">
        {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {fmt(total)}
      </span>
      <div className="flex items-center gap-1">
        <button
          disabled={page === 1}
          onClick={() => onPage(page - 1)}
          className="p-1.5 rounded-md hover:bg-knotic-subtle hover:text-knotic-text disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={15} />
        </button>
        <span className="px-2.5 tabular-nums">{page} / {totalPages}</span>
        <button
          disabled={page === totalPages}
          onClick={() => onPage(page + 1)}
          className="p-1.5 rounded-md hover:bg-knotic-subtle hover:text-knotic-text disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
};

const UsersTable = ({
  users,
  usersTotal,
  usersPage,
  usersSearch,
  usersRole,
  usersSuspended,
  usersLoading,
  actionLoading,
  onSearchChange,
  onRoleFilterChange,
  onSuspendedFilterChange,
  onPageChange,
  onExport,
  onEmailUser,
  onRoleChange,
  onToggleSuspend,
  onDeleteUser,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(null); // { id, label }
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await onDeleteUser(confirmDelete.id);
      setConfirmDelete(null);
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="relative w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-knotic-muted pointer-events-none" />
          <input
            value={usersSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name or email…"
            className="field !h-9 !pl-9 text-[13px]"
          />
        </div>
        <select
          value={usersRole}
          onChange={(e) => onRoleFilterChange(e.target.value)}
          className="field !h-9 !w-auto !pr-8 text-[13px]"
        >
          <option value="">All roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <select
          value={usersSuspended}
          onChange={(e) => onSuspendedFilterChange(e.target.value)}
          className="field !h-9 !w-auto !pr-8 text-[13px]"
        >
          <option value="">All statuses</option>
          <option value="false">Active</option>
          <option value="true">Suspended</option>
        </select>
        <button onClick={onExport} className="btn-secondary btn-sm ml-auto !h-9">
          <Download size={13} /> Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="border border-knotic-border rounded-lg overflow-hidden bg-knotic-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-knotic-border text-knotic-muted">
              <th className="text-left px-5 py-2.5 font-medium text-xs">User</th>
              <th className="text-left px-5 py-2.5 font-medium text-xs">Role</th>
              <th className="text-left px-5 py-2.5 font-medium text-xs">Jobs</th>
              <th className="text-left px-5 py-2.5 font-medium text-xs">Joined</th>
              <th className="text-left px-5 py-2.5 font-medium text-xs">Status</th>
              <th className="text-right px-5 py-2.5 font-medium text-xs">Actions</th>
            </tr>
          </thead>
          <tbody>
            {usersLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-knotic-border/60 last:border-b-0">
                  <td className="px-5 py-3"><Skeleton className="h-4 w-32" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-16" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-8" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-20" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-16" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-20 ml-auto" /></td>
                </tr>
              ))
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-[13px] text-knotic-muted">
                  No users found
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id} className="border-b border-knotic-border/60 last:border-b-0 hover:bg-knotic-subtle/40 transition-colors">
                  <td className="px-5 py-3">
                    <p className="text-knotic-text font-medium text-[13px]">{u.name || '—'}</p>
                    <p className="text-knotic-muted text-xs">{u.email}</p>
                  </td>
                  <td className="px-5 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => onRoleChange(u._id, e.target.value)}
                      disabled={actionLoading === u._id + '_role'}
                      className="bg-transparent border border-knotic-border text-knotic-text text-xs rounded-md px-1.5 py-1 focus:outline-none focus:border-knotic-accent"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-5 py-3 text-knotic-muted tabular-nums">{u.jobCount}</td>
                  <td className="px-5 py-3 text-knotic-muted text-xs tabular-nums">{fmtDate(u.createdAt)}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-xs ${u.isSuspended ? 'text-red-500' : 'text-knotic-muted'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${u.isSuspended ? 'bg-red-500' : 'bg-emerald-500'}`} />
                      {u.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-0.5">
                      <button
                        onClick={() => onEmailUser(u)}
                        title="Email user"
                        className="p-1.5 rounded-md text-knotic-muted/80 hover:text-knotic-text hover:bg-knotic-subtle transition-colors"
                      >
                        <Mail size={14} strokeWidth={1.75} />
                      </button>
                      <button
                        onClick={() => onToggleSuspend(u._id)}
                        disabled={actionLoading === u._id + '_suspend'}
                        title={u.isSuspended ? 'Unsuspend' : 'Suspend'}
                        className="p-1.5 rounded-md text-knotic-muted/80 hover:text-knotic-warning hover:bg-knotic-subtle transition-colors"
                      >
                        {u.isSuspended ? <Shield size={14} strokeWidth={1.75} /> : <ShieldOff size={14} strokeWidth={1.75} />}
                      </button>
                      <button
                        onClick={() => setConfirmDelete({ id: u._id, label: u.email })}
                        title="Delete user"
                        className="p-1.5 rounded-md text-knotic-muted/80 hover:text-knotic-error hover:bg-knotic-error/[0.07] transition-colors"
                      >
                        <Trash2 size={14} strokeWidth={1.75} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={usersPage} total={usersTotal} limit={15} onPage={onPageChange} />

      {/* Deletion Dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 fade-in">
          <div className="bg-knotic-card border border-knotic-border rounded-xl shadow-xl p-6 max-w-sm w-full overlay-in">
            <h3 className="text-knotic-text font-semibold text-[15px] mb-2">Confirm delete</h3>
            <p className="text-knotic-muted text-sm leading-relaxed mb-6">
              Permanently delete user <span className="text-knotic-text font-medium">{confirmDelete.label}</span>?
              All their jobs will also be deleted. This cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary btn-sm !h-9 !px-4">
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center justify-center h-9 px-4 rounded-md bg-knotic-error text-white text-sm font-medium hover:opacity-90 disabled:opacity-50"
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersTable;
