function StatCard({ icon, value, label, valueClass = 'text-white' }) {
  return (
    <div className="bg-[#252525] rounded-xl border border-white/10 p-5">
      <div className="text-2xl">{icon}</div>
      <p className={`text-3xl font-bold mt-2 ${valueClass}`}>{value}</p>
      <p className="text-sm text-gray-400 mt-1">{label}</p>
    </div>
  );
}

export default function StatsGrid({ stats }) {
  const sb = stats.statusBreakdown || {};
  const inProgress = (sb.applied || 0) + (sb.oa || 0) + (sb.interview || 0);

  const cards = [
    { icon: '💼', value: stats.totalApplications ?? 0, label: 'Total Applications', valueClass: 'text-white' },
    { icon: '⏱️', value: inProgress, label: 'In Progress', valueClass: 'text-[#3498DB]' },
    { icon: '🏆', value: sb.offered || 0, label: 'Offers', valueClass: 'text-[#2ECC71]' },
    { icon: '❌', value: sb.rejected || 0, label: 'Rejections', valueClass: 'text-[#E74C3C]' },
    { icon: '📊', value: `${stats.responseRate ?? 0}%`, label: 'Response Rate', valueClass: 'text-[#E67E22]' },
    { icon: '🎯', value: `${stats.offerRate ?? 0}%`, label: 'Offer Rate', valueClass: 'text-[#2ECC71]' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((c) => (
        <StatCard key={c.label} {...c} />
      ))}
    </div>
  );
}
