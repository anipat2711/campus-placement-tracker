const ROUND_TYPE_CONFIG = {
  phone: { label: 'Phone', className: 'bg-blue-600 text-blue-100' },
  technical: { label: 'Technical', className: 'bg-purple-600 text-purple-100' },
  dsa: { label: 'DSA', className: 'bg-orange-600 text-orange-100' },
  system_design: { label: 'System Design', className: 'bg-teal-600 text-teal-100' },
  hr: { label: 'HR', className: 'bg-green-600 text-green-100' },
  behavioral: { label: 'Behavioral', className: 'bg-yellow-600 text-yellow-100' },
  group_discussion: { label: 'Group Discussion', className: 'bg-pink-600 text-pink-100' },
};

const OUTCOME_CONFIG = {
  pending: { label: 'Pending', className: 'bg-gray-600 text-gray-200' },
  passed: { label: 'Passed', className: 'bg-green-600 text-green-100' },
  failed: { label: 'Failed', className: 'bg-red-600 text-red-100' },
  waiting: { label: 'Waiting', className: 'bg-yellow-600 text-yellow-100' },
};

const MODE_LABELS = { online: 'Online', onsite: 'Onsite' };

function formatDateTime(date) {
  if (!date) return null;
  // Render the stored UTC instant in the user's local timezone.
  return new Date(date).toLocaleString('en-IN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export default function InterviewCard({ interview, onEdit, onDelete }) {
  const {
    roundNumber,
    roundType,
    scheduledDate,
    duration,
    mode,
    platform,
    outcome,
    questions = [],
    applicationId,
  } = interview;

  const typeConfig = ROUND_TYPE_CONFIG[roundType] || ROUND_TYPE_CONFIG.technical;
  const outcomeConfig = OUTCOME_CONFIG[outcome] || OUTCOME_CONFIG.pending;

  const company = applicationId?.company;
  const role = applicationId?.role;

  const handleDelete = () => {
    if (window.confirm('Delete this interview entry?')) {
      onDelete?.(interview._id);
    }
  };

  return (
    <div className="bg-[#252525] rounded-lg border border-white/10 p-4 hover:border-white/20 transition-all">
      <div className="flex items-center gap-2">
        <span className="rounded-full px-2.5 py-1 text-xs font-bold bg-white/10 text-white">
          R{roundNumber}
        </span>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${typeConfig.className}`}>
          {typeConfig.label}
        </span>
      </div>

      <div className="mt-3">
        {company && <p className="font-bold text-white">{company}</p>}
        {role && <p className="text-gray-300 text-sm">{role}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-gray-400">
        {scheduledDate && <span>{formatDateTime(scheduledDate)}</span>}
        {duration ? <span className="bg-white/5 rounded px-2 py-0.5">{duration} min</span> : null}
        {mode && <span className="bg-white/5 rounded px-2 py-0.5">{MODE_LABELS[mode] || mode}</span>}
        {platform && <span className="bg-white/5 rounded px-2 py-0.5">{platform}</span>}
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${outcomeConfig.className}`}>
            {outcomeConfig.label}
          </span>
          <span className="text-gray-400 text-xs">
            {questions.length} {questions.length === 1 ? 'question' : 'questions'} logged
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onEdit?.(interview)}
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
    </div>
  );
}
