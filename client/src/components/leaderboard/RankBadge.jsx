const MEDAL_CONFIG = {
  1: { className: 'bg-yellow-500 text-yellow-950', content: '🏆' },
  2: { className: 'bg-gray-300 text-gray-800', content: '🥈' },
  3: { className: 'bg-amber-600 text-amber-950', content: '🥉' },
};

export default function RankBadge({ rank }) {
  const medal = MEDAL_CONFIG[rank];

  return (
    <span
      className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${
        medal ? medal.className : 'bg-gray-600 text-gray-200'
      }`}
    >
      {medal ? medal.content : rank}
    </span>
  );
}
