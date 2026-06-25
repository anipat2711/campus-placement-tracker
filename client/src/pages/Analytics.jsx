import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useAnalytics } from '../hooks/useAnalytics';
import StatsGrid from '../components/analytics/StatsGrid';
import StatusPieChart from '../components/analytics/StatusPieChart';
import TimelineChart from '../components/analytics/TimelineChart';
import CompanyBreakdown from '../components/analytics/CompanyBreakdown';

const ROUND_TYPE_LABELS = {
  phone: 'Phone',
  technical: 'Technical',
  dsa: 'DSA',
  system_design: 'System Design',
  hr: 'HR',
  behavioral: 'Behavioral',
  group_discussion: 'Group Discussion',
};

function WeeklyActivity({ weeklyActivity = [] }) {
  const data = weeklyActivity.map((w) => ({ name: `W${w.week}`, count: w.count }));

  return (
    <div className="bg-[#252525] rounded-xl border border-white/10 p-5">
      <h3 className="text-white font-semibold mb-4">Weekly Activity (last 8 weeks)</h3>
      {data.length === 0 ? (
        <p className="text-gray-500 text-sm">No recent activity.</p>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" tick={{ fill: 'rgba(255,255,255,0.5)' }} />
            <YAxis allowDecimals={false} stroke="rgba(255,255,255,0.5)" tick={{ fill: 'rgba(255,255,255,0.5)' }} />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{
                backgroundColor: '#171717',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 8,
                color: '#fff',
              }}
            />
            <Bar dataKey="count" fill="#3498DB" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

function InterviewStatItem({ value, label }) {
  return (
    <div className="bg-[#171717] border border-white/10 rounded-lg p-4 text-center">
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-sm text-gray-400 mt-1">{label}</p>
    </div>
  );
}

export default function Analytics() {
  const { data, isLoading, isError, refetch } = useAnalytics();
  const analytics = data?.data?.data;

  if (isLoading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white mb-6">Analytics</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 bg-[#252525] border border-white/10 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white mb-6">Analytics</h1>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-[#E74C3C] mb-4">Failed to load analytics.</p>
          <button
            type="button"
            onClick={refetch}
            className="bg-[#2ECC71] hover:bg-[#27AE60] text-white font-semibold rounded-lg px-4 py-2.5 transition-all"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!analytics || analytics.totalApplications === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white mb-6">Analytics</h1>
        <div className="border border-dashed border-white/10 rounded-lg p-12 text-center text-gray-500">
          Start tracking applications to see your analytics here
        </div>
      </div>
    );
  }

  const iv = analytics.interviewStats || {};
  const passRate = iv.total > 0 ? Math.round((iv.passed / iv.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Analytics</h1>

      <StatsGrid stats={analytics} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StatusPieChart statusBreakdown={analytics.statusBreakdown} />
        <TimelineChart monthlyTrend={analytics.monthlyTrend} />
      </div>

      <CompanyBreakdown topCompanies={analytics.topCompanies} />

      <WeeklyActivity weeklyActivity={analytics.weeklyActivity} />

      <div className="bg-[#252525] rounded-xl border border-white/10 p-5">
        <h3 className="text-white font-semibold mb-4">Interview Stats</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <InterviewStatItem value={iv.total ?? 0} label="Total Rounds" />
          <InterviewStatItem value={`${passRate}%`} label="Pass Rate" />
          <InterviewStatItem
            value={iv.mostCommonRoundType ? ROUND_TYPE_LABELS[iv.mostCommonRoundType] || iv.mostCommonRoundType : '—'}
            label="Most Common Round"
          />
        </div>
      </div>
    </div>
  );
}
