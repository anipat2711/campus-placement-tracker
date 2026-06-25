import StatusBadge from './StatusBadge';

const TYPE_LABELS = {
  fulltime: 'Full-time',
  internship: 'Internship',
  contract: 'Contract',
};

function formatDate(date) {
  if (!date) return null;
  return new Date(date).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function ApplicationCard({ application, onEdit, onDelete }) {
  const { company, role, status, type, location, salary, appliedDate } = application;

  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit?.(application);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Delete the application for ${company}?`)) {
      onDelete?.(application._id);
    }
  };

  // Stop pointer events from reaching the drag listeners on the wrapper.
  const stopDrag = (e) => e.stopPropagation();

  return (
    <div className="bg-[#252525] rounded-lg border border-white/10 p-4 hover:border-[#2ECC71]/30 cursor-grab transition-all">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-bold text-white">{company}</h3>
        <StatusBadge status={status} />
      </div>

      <p className="text-gray-300 text-sm mt-1">{role}</p>

      <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-gray-400">
        {location && <span className="bg-white/5 rounded px-2 py-0.5">{location}</span>}
        {type && <span className="bg-white/5 rounded px-2 py-0.5">{TYPE_LABELS[type] || type}</span>}
        {appliedDate && <span>{formatDate(appliedDate)}</span>}
      </div>

      {salary && <p className="text-[#2ECC71] font-semibold text-sm mt-2">{salary}</p>}

      <div className="flex items-center justify-end gap-3 mt-3">
        <button
          type="button"
          onPointerDown={stopDrag}
          onClick={handleEdit}
          title="Edit"
          className="text-gray-400 hover:text-[#E67E22] transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </button>
        <button
          type="button"
          onPointerDown={stopDrag}
          onClick={handleDelete}
          title="Delete"
          className="text-gray-400 hover:text-[#E74C3C] transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
