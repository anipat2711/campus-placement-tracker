import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { useApplications, useApplicationStats } from '../hooks/useApplications';
import { useUpcomingInterviews } from '../hooks/useInterviews';
import { useAnalytics } from '../hooks/useAnalytics';
import StatusBadge from '../components/applications/StatusBadge';
import ApplicationModal from '../components/applications/ApplicationModal';

const STATUS_PIPELINE = [
  { key: 'wishlist', label: 'Wishlist', color: '#6B7280' },
  { key: 'applied', label: 'Applied', color: '#3B82F6' },
  { key: 'oa', label: 'OA', color: '#8B5CF6' },
  { key: 'interview', label: 'Interview', color: '#EAB308' },
  { key: 'offered', label: 'Offered', color: '#22C55E' },
  { key: 'rejected', label: 'Rejected', color: '#EF4444' },
  { key: 'withdrawn', label: 'Withdrawn', color: '#9CA3AF' },
];

const ROUND_TYPE_LABELS = {
  phone: 'Phone',
  technical: 'Technical',
  dsa: 'DSA',
  system_design: 'System Design',
  hr: 'HR',
  behavioral: 'Behavioral',
  group_discussion: 'Group Discussion',
};

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDateTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function StatCard({ icon, value, label, valueClass = 'text-white' }) {
  return (
    <div className="bg-[#252525] rounded-xl border border-white/10 p-4">
      <div className="text-xl">{icon}</div>
      <p className={`text-2xl font-bold mt-1 ${valueClass}`}>{value}</p>
      <p className="text-sm text-gray-400 mt-0.5">{label}</p>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-10 w-64 bg-[#252525] rounded animate-pulse" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 bg-[#252525] border border-white/10 rounded-xl animate-pulse" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-64 bg-[#252525] border border-white/10 rounded-xl animate-pulse" />
        <div className="h-64 bg-[#252525] border border-white/10 rounded-xl animate-pulse" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [modalOpen, setModalOpen] = useState(false);

  const statsQuery = useApplicationStats();
  const upcomingQuery = useUpcomingInterviews();
  const analyticsQuery = useAnalytics();
  const appsQuery = useApplications();

  const stats = statsQuery.data?.data?.data ?? {
    total: 0,
    wishlist: 0,
    applied: 0,
    oa: 0,
    interview: 0,
    offered: 0,
    rejected: 0,
    withdrawn: 0,
  };
  const upcomingInterviews = upcomingQuery.data?.data?.data ?? [];
  const analytics = analyticsQuery.data?.data?.data;
  const applications = appsQuery.data?.data?.data ?? [];

  if (statsQuery.isLoading || appsQuery.isLoading) {
    return <DashboardSkeleton />;
  }

  const active = (stats.applied || 0) + (stats.oa || 0) + (stats.interview || 0);
  const totalInterviews = analytics?.totalInterviews ?? upcomingInterviews.length;

  const recentApplications = applications.slice(0, 5);
  const nextInterviews = upcomingInterviews.slice(0, 5);

  const pipelineTotal = STATUS_PIPELINE.reduce((sum, s) => sum + (stats[s.key] || 0), 0);

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Section 1 — Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name || 'there'}</h1>
        <p className="text-gray-400 mt-1">{todayLabel}</p>
      </div>

      {/* Section 2 — Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="💼" value={stats.total} label="Total Applications" />
        <StatCard icon="⏱️" value={active} label="Active" valueClass="text-[#3498DB]" />
        <StatCard icon="🏆" value={stats.offered || 0} label="Offers" valueClass="text-[#2ECC71]" />
        <StatCard icon="🎤" value={totalInterviews} label="Interviews" valueClass="text-[#E67E22]" />
      </div>

      {/* Section 3 — Two columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Interviews */}
        <div className="bg-[#252525] rounded-xl border border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Upcoming Interviews</h2>
            <Link to="/interviews" className="text-[#2ECC71] hover:text-[#27AE60] text-sm font-medium">
              View all
            </Link>
          </div>

          {nextInterviews.length === 0 ? (
            <p className="text-gray-500 text-sm">No upcoming interviews</p>
          ) : (
            <div className="space-y-2">
              {nextInterviews.map((iv) => (
                <div key={iv._id} className="bg-[#171717] rounded-lg p-3 border border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-white font-medium truncate">
                      {iv.applicationId?.company || 'Interview'}
                    </p>
                    <span className="rounded-full px-2 py-0.5 text-xs font-semibold uppercase bg-purple-600/30 text-purple-300 whitespace-nowrap">
                      {ROUND_TYPE_LABELS[iv.roundType] || iv.roundType}
                    </span>
                  </div>
                  {iv.applicationId?.role && (
                    <p className="text-gray-400 text-sm truncate">{iv.applicationId.role}</p>
                  )}
                  {iv.scheduledDate && (
                    <p className="text-gray-500 text-xs mt-1">{formatDateTime(iv.scheduledDate)}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Applications */}
        <div className="bg-[#252525] rounded-xl border border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Recent Applications</h2>
            <Link to="/applications" className="text-[#2ECC71] hover:text-[#27AE60] text-sm font-medium">
              View all
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <p className="text-gray-500 text-sm">No applications yet</p>
          ) : (
            <div className="space-y-2">
              {recentApplications.map((app) => (
                <div key={app._id} className="bg-[#171717] rounded-lg p-3 border border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-white font-medium truncate">{app.company}</p>
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p className="text-gray-400 text-sm truncate">{app.role}</p>
                    <p className="text-gray-500 text-xs whitespace-nowrap">{formatDate(app.appliedDate || app.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Section 4 — Status pipeline */}
      <button
        type="button"
        onClick={() => navigate('/applications')}
        className="block w-full text-left bg-[#252525] rounded-xl border border-white/10 p-5 hover:border-white/20 transition-colors"
      >
        <h2 className="text-white font-semibold mb-3">Pipeline</h2>
        <div className="flex h-3 rounded-full overflow-hidden bg-white/5 mb-3">
          {pipelineTotal > 0 &&
            STATUS_PIPELINE.map((s) =>
              stats[s.key] ? (
                <div
                  key={s.key}
                  style={{ width: `${(stats[s.key] / pipelineTotal) * 100}%`, backgroundColor: s.color }}
                  title={`${s.label}: ${stats[s.key]}`}
                />
              ) : null
            )}
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {STATUS_PIPELINE.map((s) => (
            <div key={s.key} className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
              <span className="text-xs text-gray-400 truncate">{s.label}</span>
              <span className="text-xs text-white font-semibold ml-auto">{stats[s.key] || 0}</span>
            </div>
          ))}
        </div>
      </button>

      {/* Section 5 — Quick actions */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="bg-[#2ECC71] hover:bg-[#27AE60] text-white font-semibold rounded-lg px-4 py-2.5 transition-all"
        >
          + Add Application
        </button>
        <button
          type="button"
          onClick={() => navigate('/interviews')}
          className="bg-[#252525] border border-white/10 text-white hover:bg-[#2E2E2E] font-semibold rounded-lg px-4 py-2.5 transition-all"
        >
          Log Interview
        </button>
        <button
          type="button"
          onClick={() => navigate('/analytics')}
          className="bg-[#252525] border border-white/10 text-white hover:bg-[#2E2E2E] font-semibold rounded-lg px-4 py-2.5 transition-all"
        >
          View Analytics
        </button>
      </div>

      <ApplicationModal isOpen={modalOpen} onClose={() => setModalOpen(false)} application={null} />
    </div>
  );
}
