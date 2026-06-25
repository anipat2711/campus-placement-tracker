import RankBadge from './RankBadge';

function offerRateClass(rate) {
  if (rate > 50) return 'text-[#2ECC71]';
  if (rate > 25) return 'text-[#E67E22]';
  return 'text-[#E74C3C]';
}

export default function LeaderboardTable({ entries = [], currentUserId }) {
  if (entries.length === 0) {
    return (
      <div className="border border-dashed border-white/10 rounded-lg p-12 text-center text-gray-500">
        No one has joined the leaderboard yet.
      </div>
    );
  }

  return (
    <div className="bg-[#252525] rounded-xl border border-white/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#1E1E1E] text-gray-400 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Rank</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3 text-right">Applications</th>
              <th className="px-4 py-3 text-right">Interviews</th>
              <th className="px-4 py-3 text-right">Offers</th>
              <th className="px-4 py-3 text-right">Offer Rate</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, i) => {
              const isCurrentUser = currentUserId && entry.userId === currentUserId;
              return (
                <tr
                  key={entry._id}
                  className={`border-b border-white/5 hover:bg-white/5 ${
                    isCurrentUser ? 'bg-[#2ECC71]/10 border-l-2 border-l-[#2ECC71]' : ''
                  }`}
                >
                  <td className="px-4 py-3">
                    <RankBadge rank={i + 1} />
                  </td>
                  <td className="px-4 py-3 font-medium text-white">
                    {entry.displayName}
                    {isCurrentUser && (
                      <span className="ml-2 text-xs text-[#2ECC71]">(You)</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-300">{entry.totalApplications}</td>
                  <td className="px-4 py-3 text-right text-gray-300">{entry.totalInterviews}</td>
                  <td className="px-4 py-3 text-right text-gray-300">{entry.totalOffers}</td>
                  <td className={`px-4 py-3 text-right font-semibold ${offerRateClass(entry.offerRate)}`}>
                    {entry.offerRate}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
