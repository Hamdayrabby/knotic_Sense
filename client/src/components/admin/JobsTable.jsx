import { useState } from 'react';
import { Search, Download, Trash2 } from 'lucide-react';
import statusConfig from '../jobs/statusConfig';
import Pagination from '../ui/Pagination';
import ConfirmDialog from '../ui/ConfirmDialog';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '—');

const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse bg-knotic-subtle rounded ${className}`} />
);

const JobsTable = ({
  jobs,
  jobsTotal,
  jobsPage,
  jobsLimit = 15,
  jobsSearch,
  jobsStatus,
  jobsLoading,
  onSearchChange,
  onStatusFilterChange,
  onPageChange,
  onLimitChange,
  onExport,
  onDeleteJob,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(null); // { id, label }
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await onDeleteJob(confirmDelete.id);
      setConfirmDelete(null);
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="relative w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-knotic-muted pointer-events-none" />
          <input
            value={jobsSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search company or position…"
            className="field !h-9 !pl-9 text-[13px]"
          />
        </div>
        <select
          value={jobsStatus}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          className="field !h-9 !w-auto !pr-8 text-[13px]"
        >
          <option value="">All statuses</option>
          {['Interested', 'Applied', 'Interviewing', 'Offer', 'Rejected'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button onClick={onExport} className="btn-secondary btn-sm ml-auto !h-9">
          <Download size={13} /> Export CSV
        </button>
      </div>

      <div className="border border-knotic-border rounded-lg overflow-hidden bg-knotic-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-knotic-border text-knotic-muted">
              <th className="text-left px-5 py-2.5 font-medium text-xs">Position</th>
              <th className="text-left px-5 py-2.5 font-medium text-xs">User</th>
              <th className="text-left px-5 py-2.5 font-medium text-xs">Status</th>
              <th className="text-left px-5 py-2.5 font-medium text-xs">Match</th>
              <th className="text-left px-5 py-2.5 font-medium text-xs">Created</th>
              <th className="text-right px-5 py-2.5 font-medium text-xs">Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobsLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-knotic-border/60 last:border-b-0">
                  <td className="px-5 py-3"><Skeleton className="h-4 w-36" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-28" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-16" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-12" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-20" /></td>
                  <td className="px-5 py-3"><Skeleton className="h-4 w-8 ml-auto" /></td>
                </tr>
              ))
            ) : jobs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-[13px] text-knotic-muted">No jobs found</td>
              </tr>
            ) : (
              jobs.map((j) => {
                const atsScore = j.aiAnalysis?.score;
                const statusConf = statusConfig[j.status];
                return (
                  <tr key={j._id} className="border-b border-knotic-border/60 last:border-b-0 hover:bg-knotic-subtle/40 transition-colors">
                    <td className="px-5 py-3">
                      <p className="text-knotic-text font-medium text-[13px]">{j.position}</p>
                      <p className="text-knotic-muted text-xs">{j.company}</p>
                    </td>
                    <td className="px-5 py-3 text-knotic-muted text-xs truncate max-w-[180px]">
                      {j.user?.email || '—'}
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs text-knotic-muted">
                        <span className={`w-1.5 h-1.5 rounded-full ${statusConf?.dot || 'bg-knotic-muted'}`} />
                        {j.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 tabular-nums">
                      {atsScore != null ? (
                        <span className={`font-medium ${atsScore >= 70 ? 'text-emerald-600 dark:text-emerald-400' : atsScore >= 40 ? 'text-amber-600 dark:text-amber-400' : 'text-red-500'}`}>
                          {atsScore}%
                        </span>
                      ) : (
                        <span className="text-knotic-muted/70">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-knotic-muted text-xs tabular-nums">{fmtDate(j.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => setConfirmDelete({ id: j._id, label: `${j.position} @ ${j.company}` })}
                        className="p-1.5 rounded-md text-knotic-muted/80 hover:text-knotic-error hover:bg-knotic-error/[0.07] transition-colors"
                      >
                        <Trash2 size={14} strokeWidth={1.75} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        page={jobsPage}
        total={jobsTotal}
        limit={jobsLimit}
        onPage={onPageChange}
        onLimitChange={onLimitChange}
      />

      {/* Deletion Dialog */}
      <ConfirmDialog
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Confirm delete"
        message={
          confirmDelete
            ? `Permanently delete job ${confirmDelete.label}? This cannot be undone.`
            : ''
        }
        confirmText="Delete"
        isLoading={deleting}
      />
    </div>
  );
};

export default JobsTable;
