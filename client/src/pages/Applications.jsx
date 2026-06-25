import { useState } from 'react';
import {
  useApplications,
  useApplicationStats,
  useDeleteApplication,
} from '../hooks/useApplications';
import KanbanBoard from '../components/applications/KanbanBoard';
import ApplicationModal from '../components/applications/ApplicationModal';
import StatusBadge from '../components/applications/StatusBadge';

const TYPE_LABELS = {
  fulltime: 'Full-time',
  internship: 'Internship',
  contract: 'Contract',
};

function formatDate(date) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function StatCard({ label, value, valueClass = 'text-white' }) {
  return (
    <div className="bg-[#252525] rounded-lg border border-white/10 px-4 py-3">
      <p className="text-gray-400 text-xs uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${valueClass}`}>{value}</p>
    </div>
  );
}

function ToggleBtn({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
        active
          ? 'bg-[#2ECC71] text-white'
          : 'bg-[#252525] text-gray-400 border border-white/10 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

function SkeletonColumns() {
  return (
    <div className="flex gap-4 overflow-hidden h-full">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="w-72 min-w-[288px] flex-shrink-0">
          <div className="h-5 w-24 bg-white/10 rounded mb-3 animate-pulse" />
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, j) => (
              <div key={j} className="h-24 bg-[#252525] border border-white/10 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ErrorState({ onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <p className="text-[#E74C3C] mb-4">Failed to load applications.</p>
      <button
        type="button"
        onClick={onRetry}
        className="bg-[#2ECC71] hover:bg-[#27AE60] text-white font-semibold rounded-lg px-4 py-2.5 transition-all"
      >
        Retry
      </button>
    </div>
  );
}

function ListView({ applications, onEdit, onDelete }) {
  if (applications.length === 0) {
    return (
      <div className="border border-dashed border-white/10 rounded-lg p-12 text-center text-gray-500">
        No applications yet.
      </div>
    );
  }

  const handleDelete = (app) => {
    if (window.confirm(`Delete the application for ${app.company}?`)) {
      onDelete(app._id);
    }
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-white/10">
      <table className="w-full text-left text-sm">
        <thead className="bg-[#252525] text-gray-400 uppercase text-xs">
          <tr>
            <th className="px-4 py-3">Company</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Location</th>
            <th className="px-4 py-3">Applied</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {applications.map((app) => (
            <tr key={app._id} className="hover:bg-white/5">
              <td className="px-4 py-3 font-semibold text-white">{app.company}</td>
              <td className="px-4 py-3 text-gray-300">{app.role}</td>
              <td className="px-4 py-3"><StatusBadge status={app.status} /></td>
              <td className="px-4 py-3 text-gray-400">{TYPE_LABELS[app.type] || app.type}</td>
              <td className="px-4 py-3 text-gray-400">{app.location || '—'}</td>
              <td className="px-4 py-3 text-gray-400">{formatDate(app.appliedDate)}</td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => onEdit(app)}
                    className="text-gray-400 hover:text-[#E67E22] transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(app)}
                    className="text-gray-400 hover:text-[#E74C3C] transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Applications() {
  const [view, setView] = useState('board');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const { data: appsRes, isLoading, isError, refetch } = useApplications();
  const { data: statsRes } = useApplicationStats();
  const deleteMutation = useDeleteApplication();

  const applications = appsRes?.data?.data ?? [];
  const stats = statsRes?.data?.data ?? {
    total: 0,
    wishlist: 0,
    applied: 0,
    oa: 0,
    interview: 0,
    offered: 0,
    rejected: 0,
    withdrawn: 0,
  };

  const inProgress = (stats.applied || 0) + (stats.oa || 0) + (stats.interview || 0);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (app) => {
    setEditing(app);
    setModalOpen(true);
  };
  const handleDelete = (id) => deleteMutation.mutate(id);

  const sortedByDate = [...applications].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Applications</h1>
        <button
          type="button"
          onClick={openCreate}
          className="bg-[#2ECC71] hover:bg-[#27AE60] text-white rounded-lg px-4 py-2.5 font-semibold transition-all"
        >
          + Add Application
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard label="Total" value={stats.total} />
        <StatCard label="In Progress" value={inProgress} />
        <StatCard label="Offers" value={stats.offered} valueClass="text-[#2ECC71]" />
        <StatCard label="Rejections" value={stats.rejected} valueClass="text-[#E74C3C]" />
      </div>

      <div className="flex items-center gap-2 mb-4">
        <ToggleBtn active={view === 'board'} onClick={() => setView('board')}>
          ▦ Board
        </ToggleBtn>
        <ToggleBtn active={view === 'list'} onClick={() => setView('list')}>
          ☰ List
        </ToggleBtn>
      </div>

      <div className="flex-1 min-h-0">
        {isLoading ? (
          <SkeletonColumns />
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : view === 'board' ? (
          <KanbanBoard applications={applications} onEdit={openEdit} onDelete={handleDelete} />
        ) : (
          <ListView applications={sortedByDate} onEdit={openEdit} onDelete={handleDelete} />
        )}
      </div>

      <ApplicationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        application={editing}
      />
    </div>
  );
}
