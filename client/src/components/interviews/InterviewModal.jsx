import { useEffect, useState } from 'react';
import { useCreateInterview, useUpdateInterview } from '../../hooks/useInterviews';
import { useApplications } from '../../hooks/useApplications';
import QuestionList from './QuestionList';

const ROUND_TYPE_OPTIONS = [
  { value: 'phone', label: 'Phone' },
  { value: 'technical', label: 'Technical' },
  { value: 'dsa', label: 'DSA' },
  { value: 'system_design', label: 'System Design' },
  { value: 'hr', label: 'HR' },
  { value: 'behavioral', label: 'Behavioral' },
  { value: 'group_discussion', label: 'Group Discussion' },
];

const MODE_OPTIONS = [
  { value: 'online', label: 'Online' },
  { value: 'onsite', label: 'Onsite' },
];

const OUTCOME_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'passed', label: 'Passed' },
  { value: 'failed', label: 'Failed' },
  { value: 'waiting', label: 'Waiting' },
];

const EMPTY = {
  applicationId: '',
  roundNumber: 1,
  roundType: 'technical',
  scheduledDate: '',
  duration: 60,
  mode: 'online',
  platform: '',
  prepNotes: '',
  feedback: '',
  outcome: 'pending',
};

const inputClass =
  'w-full bg-[#171717] border border-white/20 text-white rounded-lg px-4 py-2.5 focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20 focus:outline-none transition-all';
const labelClass = 'text-gray-300 text-sm font-semibold mb-1 block';

// Convert a stored UTC ISO date into the local wall-clock value the
// datetime-local input expects (YYYY-MM-DDTHH:mm), using the browser's tz.
function toLocalInput(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export default function InterviewModal({ isOpen, onClose, interview, applicationId }) {
  const [form, setForm] = useState(EMPTY);
  const createMut = useCreateInterview();
  const updateMut = useUpdateInterview();

  // Application list only needed when the application isn't pre-selected.
  const lockedAppId = applicationId || interview?.applicationId?._id || interview?.applicationId;
  const { data: appsRes } = useApplications();
  const applications = appsRes?.data?.data ?? [];

  const isEditing = Boolean(interview);
  const pending = createMut.isPending || updateMut.isPending;
  const error = createMut.error || updateMut.error;

  useEffect(() => {
    if (!isOpen) return;
    if (interview) {
      const appId =
        typeof interview.applicationId === 'object'
          ? interview.applicationId?._id
          : interview.applicationId;
      setForm({
        applicationId: appId || '',
        roundNumber: interview.roundNumber ?? 1,
        roundType: interview.roundType || 'technical',
        scheduledDate: toLocalInput(interview.scheduledDate),
        duration: interview.duration ?? 60,
        mode: interview.mode || 'online',
        platform: interview.platform || '',
        prepNotes: interview.prepNotes || '',
        feedback: interview.feedback || '',
        outcome: interview.outcome || 'pending',
      });
    } else {
      setForm({ ...EMPTY, applicationId: applicationId || '' });
    }
    createMut.reset();
    updateMut.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, interview, applicationId]);

  if (!isOpen) return null;

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      applicationId: lockedAppId || form.applicationId,
      roundNumber: Number(form.roundNumber),
      roundType: form.roundType,
      // Convert the local datetime-local value to a UTC instant on the client
      // (browser knows the user's tz) so the server stores the correct moment.
      scheduledDate: form.scheduledDate
        ? new Date(form.scheduledDate).toISOString()
        : undefined,
      duration: form.duration === '' ? undefined : Number(form.duration),
      mode: form.mode,
      platform: form.platform,
      prepNotes: form.prepNotes,
      feedback: form.feedback,
      outcome: form.outcome,
    };

    if (isEditing) {
      updateMut.mutate({ id: interview._id, ...payload }, { onSuccess: onClose });
    } else {
      createMut.mutate(payload, { onSuccess: onClose });
    }
  };

  const lockedApp =
    (isEditing && typeof interview.applicationId === 'object' && interview.applicationId) ||
    applications.find((a) => a._id === lockedAppId);

  return (
    <div
      className="bg-black/60 fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#252525] rounded-2xl border border-white/10 p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold text-white mb-4">
          {isEditing ? 'Edit Interview' : 'Log Interview'}
        </h2>

        {error && (
          <div className="mb-4 rounded-lg bg-[#E74C3C]/10 border border-[#E74C3C]/30 text-[#E74C3C] text-sm p-3">
            {error.response?.data?.message || 'Something went wrong. Please try again.'}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Application *</label>
            {lockedAppId ? (
              <div className="w-full bg-[#171717] border border-white/10 text-gray-400 rounded-lg px-4 py-2.5">
                {lockedApp ? `${lockedApp.company} — ${lockedApp.role}` : 'Selected application'}
              </div>
            ) : (
              <select
                required
                value={form.applicationId}
                onChange={update('applicationId')}
                className={inputClass}
              >
                <option value="">Select an application…</option>
                {applications.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.company} — {a.role}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Round Number *</label>
              <input
                type="number"
                min={1}
                max={20}
                required
                value={form.roundNumber}
                onChange={update('roundNumber')}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Round Type *</label>
              <select value={form.roundType} onChange={update('roundType')} className={inputClass}>
                {ROUND_TYPE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Scheduled Date</label>
              <input
                type="datetime-local"
                value={form.scheduledDate}
                onChange={update('scheduledDate')}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Duration (min)</label>
              <input
                type="number"
                min={0}
                max={480}
                value={form.duration}
                onChange={update('duration')}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Mode</label>
              <select value={form.mode} onChange={update('mode')} className={inputClass}>
                {MODE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Platform</label>
              <input
                type="text"
                value={form.platform}
                onChange={update('platform')}
                className={inputClass}
                placeholder="Zoom, Google Meet…"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Prep Notes</label>
            <textarea
              rows={6}
              value={form.prepNotes}
              onChange={update('prepNotes')}
              className={inputClass}
              placeholder="What to prepare, topics to revise…"
            />
          </div>

          <div>
            <label className={labelClass}>Feedback</label>
            <textarea
              rows={4}
              value={form.feedback}
              onChange={update('feedback')}
              className={inputClass}
              placeholder="How did it go?"
            />
          </div>

          <div>
            <label className={labelClass}>Outcome</label>
            <select value={form.outcome} onChange={update('outcome')} className={inputClass}>
              {OUTCOME_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="bg-transparent border border-white/20 text-gray-300 hover:bg-white/5 rounded-lg px-4 py-2.5 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending}
              className="bg-[#2ECC71] hover:bg-[#27AE60] text-white font-semibold rounded-lg px-4 py-2.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {pending ? 'Saving…' : isEditing ? 'Save' : 'Create'}
            </button>
          </div>
        </form>

        {isEditing && (
          <div className="mt-6 border-t border-white/10 pt-4">
            <h3 className="text-white font-semibold mb-3">Questions</h3>
            <QuestionList
              questions={interview.questions}
              interviewId={interview._id}
              canAdd
            />
          </div>
        )}
      </div>
    </div>
  );
}
