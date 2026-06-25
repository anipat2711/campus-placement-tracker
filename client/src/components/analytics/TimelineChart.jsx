import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export default function TimelineChart({ monthlyTrend = [] }) {
  const data = monthlyTrend.map((m) => ({
    name: MONTH_NAMES[(m.month || 1) - 1] || String(m.month),
    count: m.count,
  }));

  return (
    <div className="bg-[#252525] rounded-xl border border-white/10 p-5">
      <h3 className="text-white font-semibold mb-4">Applications Over Time</h3>
      {data.length === 0 ? (
        <p className="text-gray-500 text-sm">No data to display.</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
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
            <Bar dataKey="count" fill="#2ECC71" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
