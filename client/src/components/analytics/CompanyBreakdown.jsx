export default function CompanyBreakdown({ topCompanies = [] }) {
  const max = topCompanies.reduce((m, c) => Math.max(m, c.count), 0) || 1;

  return (
    <div className="bg-[#252525] rounded-xl border border-white/10 p-5">
      <h3 className="text-white font-semibold mb-4">Top Companies</h3>
      {topCompanies.length === 0 ? (
        <p className="text-gray-500 text-sm">No data to display.</p>
      ) : (
        <div className="space-y-3">
          {topCompanies.map((c) => (
            <div key={c.company} className="flex items-center gap-3">
              <span className="w-32 truncate text-sm text-white" title={c.company}>
                {c.company}
              </span>
              <div className="flex-1 bg-white/5 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(c.count / max) * 100}%`,
                    background: 'linear-gradient(to right, #2ECC71, #27AE60)',
                  }}
                />
              </div>
              <span className="w-6 text-right text-sm text-gray-400">{c.count}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
