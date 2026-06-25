import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const STATUS_META = [
  { key: 'wishlist', label: 'Wishlist', color: '#6B7280' },
  { key: 'applied', label: 'Applied', color: '#3B82F6' },
  { key: 'oa', label: 'OA', color: '#8B5CF6' },
  { key: 'interview', label: 'Interview', color: '#EAB308' },
  { key: 'offered', label: 'Offered', color: '#22C55E' },
  { key: 'rejected', label: 'Rejected', color: '#EF4444' },
  { key: 'withdrawn', label: 'Withdrawn', color: '#9CA3AF' },
];

const renderLabel = ({ percent }) => `${Math.round(percent * 100)}%`;

export default function StatusPieChart({ statusBreakdown = {} }) {
  const data = STATUS_META.map((m) => ({
    name: m.label,
    value: statusBreakdown[m.key] || 0,
    color: m.color,
  })).filter((d) => d.value > 0);

  return (
    <div className="bg-[#252525] rounded-xl border border-white/10 p-5">
      <h3 className="text-white font-semibold mb-4">Status Breakdown</h3>
      {data.length === 0 ? (
        <p className="text-gray-500 text-sm">No data to display.</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={90}
              label={renderLabel}
              stroke="none"
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#171717',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 8,
                color: '#fff',
              }}
            />
            <Legend wrapperStyle={{ color: '#fff', fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
