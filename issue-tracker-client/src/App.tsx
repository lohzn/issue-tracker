import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useEffect, useState } from 'react';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProtectedRoute from './components/layout/ProtectedRoute';
import { useIssueStore } from './store/issueStore';
import { useAuthStore } from './store/authStore';
import type { Issue, IssuePriority, IssueSeverity, IssueStatus } from './types/issue';
import { useDebounce } from './hooks/useDebounce';
import { getApiErrorMessage } from './utils/error';

const statusBadgeClass: Record<IssueStatus, string> = {
  OPEN: 'bg-amber-100 text-amber-800',
  IN_PROGRESS: 'bg-sky-100 text-sky-800',
  RESOLVED: 'bg-emerald-100 text-emerald-800',
  CLOSED: 'bg-slate-200 text-slate-700',
};

const priorityBadgeClass: Record<IssuePriority, string> = {
  LOW: 'bg-lime-100 text-lime-800',
  MEDIUM: 'bg-violet-100 text-violet-800',
  HIGH: 'bg-orange-100 text-orange-800',
  CRITICAL: 'bg-rose-100 text-rose-800',
};

const severityBadgeClass: Record<IssueSeverity, string> = {
  MINOR: 'bg-green-100 text-green-800',
  MAJOR: 'bg-yellow-100 text-yellow-800',
  CRITICAL: 'bg-red-100 text-red-800',
};

const labelClass =
  'rounded-full px-2 py-1 text-[11px] font-semibold tracking-wide';

function HomePage() {
  const {
    issues,
    stats,
    loading,
    filters,
    page,
    totalPages,
    setFilters,
    setPage,
    fetchIssues,
    fetchStats,
    createIssue,
    updateIssue,
    updateIssueStatus,
    deleteIssue,
  } = useIssueStore();
  const logout = useAuthStore((s) => s.logout);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('MEDIUM');
  const [severity, setSeverity] = useState<'MINOR' | 'MAJOR' | 'CRITICAL'>('MINOR');
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'ALL'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<IssuePriority | 'ALL'>('ALL');
  const [formError, setFormError] = useState('');
  const [editingIssueId, setEditingIssueId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState<IssueStatus>('OPEN');
  const [editPriority, setEditPriority] = useState<IssuePriority>('MEDIUM');
  const [editSeverity, setEditSeverity] = useState<IssueSeverity>('MINOR');
  const [editError, setEditError] = useState('');

  const debouncedSearch = useDebounce(searchText, 450);

  useEffect(() => {
    setFilters({
      search: debouncedSearch || undefined,
      status: statusFilter === 'ALL' ? undefined : statusFilter,
      priority: priorityFilter === 'ALL' ? undefined : priorityFilter,
      page: 1,
    });
  }, [debouncedSearch, statusFilter, priorityFilter, setFilters]);

  useEffect(() => {
    fetchIssues();
    fetchStats();
  }, [fetchIssues, fetchStats, filters]);

  const onCreateIssue = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');

    try {
      await createIssue({
        title,
        description,
        status: 'OPEN',
        priority,
        severity,
      });

      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
      setSeverity('MINOR');
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, 'Failed to create issue'));
    }
  };

  const onQuickStatus = async (id: number, next: IssueStatus) => {
    const ok = window.confirm(`Mark this issue as ${next.replace('_', ' ')}?`);
    if (!ok) return;
    await updateIssueStatus(id, next);
  };

  const onDelete = async (id: number) => {
    const ok = window.confirm('Delete this issue? This cannot be undone.');
    if (!ok) return;
    await deleteIssue(id);
  };

  const openEditModal = (issue: Issue) => {
    setEditingIssueId(issue.id);
    setEditTitle(issue.title);
    setEditDescription(issue.description);
    setEditStatus(issue.status);
    setEditPriority(issue.priority);
    setEditSeverity(issue.severity);
    setEditError('');
  };

  const closeEditModal = () => {
    setEditingIssueId(null);
    setEditError('');
  };

  const onSaveEdit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingIssueId) return;

    try {
      await updateIssue(editingIssueId, {
        title: editTitle,
        description: editDescription,
        status: editStatus,
        priority: editPriority,
        severity: editSeverity,
      });
      closeEditModal();
    } catch (err: unknown) {
      setEditError(getApiErrorMessage(err, 'Failed to update issue'));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-100 via-white to-cyan-50 px-4 py-8">
      <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Issue Dashboard</h1>
          <p className="text-sm text-slate-600">Track, prioritize, and resolve issues quickly.</p>
        </div>
        <button
          onClick={logout}
          className="rounded bg-slate-900 px-4 py-2 text-white transition hover:bg-slate-700"
        >
          Logout
        </button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-xl border bg-white p-4 shadow-sm">Open: <span className="font-semibold">{stats.OPEN}</span></div>
        <div className="rounded-xl border bg-white p-4 shadow-sm">In Progress: <span className="font-semibold">{stats.IN_PROGRESS}</span></div>
        <div className="rounded-xl border bg-white p-4 shadow-sm">Resolved: <span className="font-semibold">{stats.RESOLVED}</span></div>
        <div className="rounded-xl border bg-white p-4 shadow-sm">Closed: <span className="font-semibold">{stats.CLOSED}</span></div>
      </div>

      <form onSubmit={onCreateIssue} className="mb-6 space-y-2 rounded-xl border bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Create Issue</h2>
        <input
          className="w-full rounded border p-2"
          placeholder="Issue title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          className="w-full rounded border p-2"
          placeholder="Issue description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          <select
            className="w-full rounded border p-2"
            value={priority}
            onChange={(e) => setPriority(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL')}
          >
            <option value="LOW">Priority: LOW</option>
            <option value="MEDIUM">Priority: MEDIUM</option>
            <option value="HIGH">Priority: HIGH</option>
            <option value="CRITICAL">Priority: CRITICAL</option>
          </select>
          <select
            className="w-full rounded border p-2"
            value={severity}
            onChange={(e) => setSeverity(e.target.value as 'MINOR' | 'MAJOR' | 'CRITICAL')}
          >
            <option value="MINOR">Severity: MINOR</option>
            <option value="MAJOR">Severity: MAJOR</option>
            <option value="CRITICAL">Severity: CRITICAL</option>
          </select>
        </div>
        {formError && <p className="text-sm text-red-600">{formError}</p>}
        <button className="rounded bg-cyan-700 px-4 py-2 text-white transition hover:bg-cyan-600">Create</button>
      </form>

      <div className="mb-6 grid grid-cols-1 gap-2 rounded-xl border bg-white p-4 shadow-sm md:grid-cols-3">
        <input
          className="w-full rounded border p-2"
          placeholder="Search by title or description"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <select
          className="w-full rounded border p-2"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as IssueStatus | 'ALL')}
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">OPEN</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="RESOLVED">RESOLVED</option>
          <option value="CLOSED">CLOSED</option>
        </select>
        <select
          className="w-full rounded border p-2"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as IssuePriority | 'ALL')}
        >
          <option value="ALL">All Priorities</option>
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>
      </div>

      {loading ? (
        <p className="text-slate-600">Loading issues...</p>
      ) : (
        <div className="space-y-3">
          {issues.map((issue) => (
            <div key={issue.id} className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-start justify-between gap-2">
                <h2 className="font-semibold text-slate-900">{issue.title}</h2>
                <div className="flex flex-wrap gap-1">
                  <span className={`${labelClass} ${statusBadgeClass[issue.status]}`}>{issue.status}</span>
                  <span className={`${labelClass} ${priorityBadgeClass[issue.priority]}`}>{issue.priority}</span>
                  <span className={`${labelClass} ${severityBadgeClass[issue.severity]}`}>{issue.severity}</span>
                </div>
              </div>
              <p className="text-sm text-slate-600">{issue.description}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={() => onQuickStatus(issue.id, 'RESOLVED')}
                  className="rounded border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                >
                  Mark Resolved
                </button>
                <button
                  onClick={() => openEditModal(issue)}
                  className="rounded border border-cyan-300 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700"
                >
                  Edit
                </button>
                <button
                  onClick={() => onQuickStatus(issue.id, 'CLOSED')}
                  className="rounded border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
                >
                  Mark Closed
                </button>
                <button
                  onClick={() => onDelete(issue.id)}
                  className="rounded border border-rose-300 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
          {issues.length === 0 && <p className="text-slate-600">No issues found.</p>}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-600">
          Page {page} of {totalPages}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className="rounded border px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages}
            className="rounded border px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      <div className="mt-6 text-sm text-slate-500">You can now search, filter, paginate, resolve/close, and delete issues from the dashboard.</div>
      </div>

      {editingIssueId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4">
          <form
            onSubmit={onSaveEdit}
            className="w-full max-w-xl space-y-3 rounded-xl border bg-white p-5 shadow-xl"
          >
            <h3 className="text-lg font-semibold text-slate-900">Edit Issue #{editingIssueId}</h3>
            <input
              className="w-full rounded border p-2"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              required
            />
            <textarea
              className="w-full rounded border p-2"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              required
            />
            <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
              <select
                className="w-full rounded border p-2"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as IssueStatus)}
              >
                <option value="OPEN">OPEN</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="RESOLVED">RESOLVED</option>
                <option value="CLOSED">CLOSED</option>
              </select>
              <select
                className="w-full rounded border p-2"
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value as IssuePriority)}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
              <select
                className="w-full rounded border p-2"
                value={editSeverity}
                onChange={(e) => setEditSeverity(e.target.value as IssueSeverity)}
              >
                <option value="MINOR">MINOR</option>
                <option value="MAJOR">MAJOR</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>
            {editError && <p className="text-sm text-red-600">{editError}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={closeEditModal}
                className="rounded border px-3 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-cyan-700 px-3 py-2 text-sm font-semibold text-white"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<HomePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}