import { Search } from 'lucide-react';
import Pagination from '../ui/Pagination';

const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' }) : '—';

const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse bg-knotic-subtle rounded ${className}`} />
);

const ACTION_OPTIONS = [
  'login',
  'logout',
  'logout_all',
  'register',
  'email_verified',
  'job_created',
  'job_updated',
  'job_deleted',
  'resume_uploaded',
  'resume_analyzed',
  'password_changed',
  'password_reset',
  'profile_updated',
];

const ActivityLogsTable = ({
  logs,
  logsTotal,
  logsPage,
  logsLimit = 20,
  logsSearch = '',
  logsAction = '',
  logsLoading,
  onSearchChange,
  onActionFilterChange,
  onPageChange,
  onLimitChange,
}) => {
  return (
    <div>
      {(onSearchChange || onActionFilterChange) && (
        <div className="flex flex-wrap gap-2 mb-4">
          {onSearchChange && (
            <div className="relative w-64">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-knotic-muted pointer-events-none" />
              <input
                value={logsSearch}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search user email or target…"
                className="field !h-9 !pl-9 text-[13px]"
              />
            </div>
          )}
          {onActionFilterChange && (
            <select
              value={logsAction}
              onChange={(e) => onActionFilterChange(e.target.value)}
              className="field !h-9 !w-auto !pr-8 text-[13px]"
            >
              <option value="">All actions</option>
              {ACTION_OPTIONS.map((a) => (
                <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>
              ))}
            </select>
          )}
        </div>
      )}
      <div className="border border-knotic-border rounded-lg overflow-hidden bg-knotic-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-knotic-border text-knotic-muted">
              <th className="text-left px-5 py-2.5 font-medium text-xs">Action</th>
              <th className="text-left px-5 py-2.5 font-medium text-xs">User</th>
              <th className="text-left px-5 py-2.5 font-medium text-xs">Target</th>
              <th className="text-left px-5 py-2.5 font-medium text-xs">IP</th>
              <th className="text-left px-5 py-2.5 font-medium text-xs">Time</th>
            </tr>
          </thead>
          <tbody>
            {logsLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-knotic-border/60 last:border-b-0">
                  <td className="px-5 py-3"><Skeleton className="h-4 w-24" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-32" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-20" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-20" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-24" /></td>
                </tr>
              ))
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-[13px] text-knotic-muted">No activity logged yet</td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log._id} className="border-b border-knotic-border/60 last:border-b-0 hover:bg-knotic-subtle/40 transition-colors">
                  <td className="px-5 py-3 text-knotic-text text-[13px] capitalize">
                    {log.action.replace(/_/g, ' ')}
                  </td>
                  <td className="px-5 py-3 text-knotic-muted text-xs">{log.userEmail}</td>
                  <td className="px-5 py-3 text-knotic-muted text-xs max-w-[160px] truncate">{log.target || '—'}</td>
                  <td className="px-5 py-3 text-knotic-muted/70 text-xs tabular-nums">{log.ip || '—'}</td>
                  <td className="px-5 py-3 text-knotic-muted/70 text-xs tabular-nums whitespace-nowrap">
                    {fmtDateTime(log.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        page={logsPage}
        total={logsTotal}
        limit={logsLimit}
        onPage={onPageChange}
        onLimitChange={onLimitChange}
      />
    </div>
  );
};

export default ActivityLogsTable;
