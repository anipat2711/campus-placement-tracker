import { useState } from 'react';
import useAuthStore from '../store/authStore';
import {
  useLeaderboard,
  useMyRank,
  useOptIn,
  useOptOut,
  useRefreshStats,
} from '../hooks/useLeaderboard';
import LeaderboardTable from '../components/leaderboard/LeaderboardTable';
import RankBadge from '../components/leaderboard/RankBadge';

const SORT_OPTIONS = [
  { value: 'totalOffers', label: 'Offers' },
  { value: 'totalApplications', label: 'Applications' },
  { value: 'totalInterviews', label: 'Interviews' },
  { value: 'offerRate', label: 'Offer Rate' },
];

function OptInCard() {
  const user = useAuthStore((s) => s.user);
  const [displayName, setDisplayName] = useState(user?.name || '');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const optInMut = useOptIn();

  const handleJoin = (e) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    optInMut.mutate({ displayName: displayName.trim(), isAnonymous });
  };

  return (
    <div className="bg-[#252525] rounded-xl border border-white/10 p-8 text-center max-w-md mx-auto">
      <h2 className="text-xl font-bold text-white mb-2">
        Join the leaderboard to compare your progress!
      </h2>
      <p className="text-gray-400 text-sm mb-6">
        Your data is aggregated — no one sees your specific applications.
      </p>

      {optInMut.isError && (
        <div className="mb-4 rounded-lg bg-[#E74C3C]/10 border border-[#E74C3C]/30 text-[#E74C3C] text-sm p-3">
          {optInMut.error?.response?.data?.message || 'Could not join. Try again.'}
        </div>
      )}

      <form onSubmit={handleJoin} className="space-y-4 text-left">
        <div>
          <label className="text-gray-300 text-sm font-semibold mb-1 block">Display Name</label>
          <input
            type="text"
            required
            maxLength={30}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full bg-[#171717] border border-white/20 text-white rounded-lg px-4 py-2.5 focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20 focus:outline-none transition-all"
            placeholder="How you'll appear"
          />
        </div>

        <label className="flex items-center gap-2 text-gray-300 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="accent-[#2ECC71] w-4 h-4"
          />
          Join anonymously (shown as &ldquo;Anonymous Student&rdquo;)
        </label>

        <button
          type="submit"
          disabled={optInMut.isPending}
          className="w-full bg-[#2ECC71] hover:bg-[#27AE60] text-white font-semibold rounded-lg px-4 py-2.5 transition-all disabled:opacity-60"
        >
          {optInMut.isPending ? 'Joining…' : 'Join Leaderboard'}
        </button>
      </form>
    </div>
  );
}

function MyRankCard({ rank, total, entry }) {
  const refreshMut = useRefreshStats();
  const optOutMut = useOptOut();

  return (
    <div className="bg-[#252525] rounded-xl border border-white/10 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <RankBadge rank={rank} />
          <div>
            <p className="text-white font-bold text-lg">
              Rank {rank} <span className="text-gray-400 font-normal text-sm">of {total}</span>
            </p>
            <p className="text-gray-400 text-sm">{entry.displayName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refreshMut.mutate()}
            disabled={refreshMut.isPending}
            className="bg-[#2ECC71] hover:bg-[#27AE60] text-white font-semibold rounded-lg px-4 py-2 text-sm transition-all disabled:opacity-60"
          >
            {refreshMut.isPending ? 'Refreshing…' : 'Refresh Stats'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Leave the leaderboard?')) optOutMut.mutate();
            }}
            disabled={optOutMut.isPending}
            className="border border-[#E74C3C] text-[#E74C3C] hover:bg-[#E74C3C] hover:text-white font-semibold rounded-lg px-4 py-2 text-sm transition-all disabled:opacity-60"
          >
            Leave Leaderboard
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
        <div className="bg-[#171717] border border-white/10 rounded-lg p-3 text-center">
          <p className="text-xl font-bold text-white">{entry.totalApplications}</p>
          <p className="text-xs text-gray-400 mt-1">Applications</p>
        </div>
        <div className="bg-[#171717] border border-white/10 rounded-lg p-3 text-center">
          <p className="text-xl font-bold text-white">{entry.totalInterviews}</p>
          <p className="text-xs text-gray-400 mt-1">Interviews</p>
        </div>
        <div className="bg-[#171717] border border-white/10 rounded-lg p-3 text-center">
          <p className="text-xl font-bold text-[#2ECC71]">{entry.totalOffers}</p>
          <p className="text-xs text-gray-400 mt-1">Offers</p>
        </div>
        <div className="bg-[#171717] border border-white/10 rounded-lg p-3 text-center">
          <p className="text-xl font-bold text-[#E67E22]">{entry.offerRate}%</p>
          <p className="text-xs text-gray-400 mt-1">Offer Rate</p>
        </div>
      </div>
    </div>
  );
}

export default function Leaderboard() {
  const [sortBy, setSortBy] = useState('totalOffers');
  const user = useAuthStore((s) => s.user);
  const currentUserId = user?._id || user?.id;

  const myRankQuery = useMyRank();
  const { data: boardRes, isLoading } = useLeaderboard(sortBy);

  const myRank = myRankQuery.data?.data?.data;
  const isOptedIn = Boolean(myRank?.entry);
  const entries = boardRes?.data?.data ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Leaderboard</h1>

      {myRankQuery.isLoading ? (
        <div className="h-32 bg-[#252525] border border-white/10 rounded-xl animate-pulse" />
      ) : !isOptedIn ? (
        <OptInCard />
      ) : (
        <>
          <MyRankCard rank={myRank.rank} total={myRank.total} entry={myRank.entry} />

          <div className="flex items-center gap-2">
            <label className="text-gray-400 text-sm">Sort by</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#252525] border border-white/10 text-gray-300 rounded-lg px-3 py-2 text-sm focus:border-[#2ECC71] focus:outline-none"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {isLoading ? (
            <div className="h-64 bg-[#252525] border border-white/10 rounded-xl animate-pulse" />
          ) : (
            <LeaderboardTable entries={entries} currentUserId={currentUserId} />
          )}
        </>
      )}
    </div>
  );
}
