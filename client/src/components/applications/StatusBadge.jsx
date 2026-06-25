const STATUS_CONFIG = {
  wishlist: { label: 'Wishlist', className: 'bg-gray-600 text-gray-200' },
  applied: { label: 'Applied', className: 'bg-blue-600 text-blue-100' },
  oa: { label: 'OA', className: 'bg-purple-600 text-purple-100' },
  interview: { label: 'Interview', className: 'bg-yellow-600 text-yellow-100' },
  offered: { label: 'Offered', className: 'bg-green-600 text-green-100' },
  rejected: { label: 'Rejected', className: 'bg-red-600 text-red-100' },
  withdrawn: { label: 'Withdrawn', className: 'bg-gray-500 text-gray-200' },
};

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.wishlist;

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${config.className}`}
    >
      {config.label}
    </span>
  );
}
