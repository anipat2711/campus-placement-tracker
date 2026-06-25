import { useState } from 'react';
import {
  useAllInterviews,
  useUpcomingInterviews,
  useDeleteInterview,
} from '../hooks/useInterviews';
import InterviewCard from '../components/interviews/InterviewCard';
import InterviewModal from '../components/interviews/InterviewModal';

const ROUND_TYPE_OPTIONS = [
  { value: 'phone', label: 'Phone' },
  { value: 'technical', label: 'Technical' },
  { value: 'dsa', label: 'DSA' },
  { value: 'system_design', label: 'System Design' },
  { value: 'hr', label: 'HR' },
  { value: 'behavioral', label: 'Behavioral' },
  { value: 'group_discussion', label: 'Group Discussion' },
];

const OUTCOME_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'passed', label: 'Passed' },
  { value: 'failed', label: 'Failed' },
  { value: 'waiting', label: 'Waiting' },
];

const selectClass =
  'bg-[#252525] border border-white/10 text-gray-300 rounded-lg px-3 py-2 text-sm focus:border-[#2ECC71] focus:outline-none';

function TabBtn({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
        active ? 'bg-[#2ECC71] text-white' : 'bg-[#252525] text-gray-400 border border-white/10 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

export default function Interviews() {
  const [tab, setTab] = useState('all');
  const [roundTypeFilter, setRoundTypeFilter] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const allQuery = useAllInterviews();
  const upcomingQuery = useUpcomingInterviews();
  const deleteMutation = useDeleteInterview();

  const activeQuery = tab === 'all' ? allQuery : upcomingQuery;
  const { isLoading, isError, refetch } = activeQuery;
  const interviews = activeQuery.data?.data?.data ?? [];

  const filtered = interviews.filter((iv) => {
    if (roundTypeFilter && iv.roundType !== roundTypeFilter) return false;
    if (outcomeFilter && iv.outcome !== outcomeFilter) return false;
    return true;
  });

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (interview) => {
    setEditing(interview);
    setModalOpen(true);
  };
  const handleDelete = (id) => deleteMutation.mutate(id);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Interview Journal</h1>
        <button
          type="button"
          onClick={openCreate}
          className="bg-[#2ECC71] hover:bg-[#27AE60] text-white rounded-lg px-4 py-2.5 font-semibold transition-all"
        >
          + Log Interview
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <TabBtn active={tab === 'all'} onClick={() => setTab('all')}>All</TabBtn>
          <TabBtn active={tab === 'upcoming'} onClick={() => setTab('upcoming')}>Upcoming</TabBtn>
        </div>

        <div className="flex items-center gap-2">
          <select value={roundTypeFilter} onChange={(e) => setRoundTypeFilter(e.target.value)} className={selectClass}>
            <option value="">All types</option>
            {ROUND_TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <select value={outcomeFilter} onChange={(e) => setOutcomeFilter(e.target.value)} className={selectClass}>
            <option value="">All outcomes</option>
            {OUTCOME_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 bg-[#252525] border border-white/10 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-[#E74C3C] mb-4">Failed to load interviews.</p>
          <button
            type="button"
            onClick={refetch}
            className="bg-[#2ECC71] hover:bg-[#27AE60] text-white font-semibold rounded-lg px-4 py-2.5 transition-all"
          >
            Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="border border-dashed border-white/10 rounded-lg p-12 text-center text-gray-500">
          No interviews logged yet. Add your first one!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((iv) => (
            <InterviewCard key={iv._id} interview={iv} onEdit={openEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <InterviewModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        interview={editing}
      />
    </div>
  );
}
