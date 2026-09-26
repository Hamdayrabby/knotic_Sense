import { ChevronLeft, ChevronRight } from 'lucide-react';

const fmt = (n) => (n == null ? '—' : Number(n).toLocaleString());
const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' }) : '—';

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

const ActivityLogsTable = ({
  logs,
  logsTotal,
  logsPage,
  logsLoading,
  onPageChange,
}) => {
  return (
    <div>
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
      <Pagination page={logsPage} total={logsTotal} limit={20} onPage={onPageChange} />
    </div>
  );
};

export default ActivityLogsTable;
