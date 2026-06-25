import { useEffect, useState } from 'react';
import { useCreateApplication, useUpdateApplication } from '../../hooks/useApplications';

const STATUS_OPTIONS = [
  { value: 'wishlist', label: 'Wishlist' },
  { value: 'applied', label: 'Applied' },
  { value: 'oa', label: 'OA' },
  { value: 'interview', label: 'Interview' },
  { value: 'offered', label: 'Offered' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

const TYPE_OPTIONS = [
  { value: 'fulltime', label: 'Full-time' },
  { value: 'internship', label: 'Internship' },
  { value: 'contract', label: 'Contract' },
];

const EMPTY = {
  company: '',
  role: '',
  status: 'wishlist',
  type: 'fulltime',
  location: '',
  salary: '',
  jobUrl: '',
  appliedDate: '',
  deadlineDate: '',
  notes: '',
};

const inputClass =
  'w-full bg-[#171717] border border-white/20 text-white rounded-lg px-4 py-2.5 focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20 focus:outline-none transition-all';
const labelClass = 'text-gray-300 text-sm font-semibold mb-1 block';

function toDateInput(value) {
  if (!value) return '';
  return String(value).slice(0, 10);
}

function Select({ label, value, onChange, options }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="relative">
        <select value={value} onChange={onChange} className={`${inputClass} appearance-none pr-10`}>
          {options.map((o) => (
            <option key={o.value} value={o.value} className="bg-[#171717]">
              {o.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
          ▾
        </span>
      </div>
    </div>
  );
}

export default function ApplicationModal({ isOpen, onClose, application }) {
  const [form, setForm] = useState(EMPTY);
  const createMut = useCreateApplication();
  const updateMut = useUpdateApplication();

  const isEditing = Boolean(application);
  const pending = createMut.isPending || updateMut.isPending;
  const error = createMut.error || updateMut.error;

  useEffect(() => {
    if (!isOpen) return;
    if (application) {
      setForm({
        company: application.company || '',
        role: application.role || '',
        status: application.status || 'wishlist',
        type: application.type || 'fulltime',
        location: application.location || '',
        salary: application.salary || '',
        jobUrl: application.jobUrl || '',
        appliedDate: toDateInput(application.appliedDate),
        deadlineDate: toDateInput(application.deadlineDate),
        notes: application.notes || '',
      });
    } else {
      setForm(EMPTY);
    }
    createMut.reset();
    updateMut.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, application]);

  if (!isOpen) return null;

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      company: form.company.trim(),
      role: form.role.trim(),
      status: form.status,
      type: form.type,
      location: form.location,
      salary: form.salary,
      jobUrl: form.jobUrl,
      notes: form.notes,
      appliedDate: form.appliedDate || undefined,
      deadlineDate: form.deadlineDate || undefined,
    };

    if (isEditing) {
      updateMut.mutate({ id: application._id, ...payload }, { onSuccess: onClose });
    } else {
      createMut.mutate(payload, { onSuccess: onClose });
    }
  };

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
          {isEditing ? 'Edit Application' : 'Add Application'}
        </h2>

        {error && (
          <div className="mb-4 rounded-lg bg-[#E74C3C]/10 border border-[#E74C3C]/30 text-[#E74C3C] text-sm p-3">
            {error.response?.data?.message || 'Something went wrong. Please try again.'}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Company *</label>
            <input
              type="text"
              required
              value={form.company}
              onChange={update('company')}
              className={inputClass}
              placeholder="Acme Corp"
            />
          </div>

          <div>
            <label className={labelClass}>Role *</label>
            <input
              type="text"
              required
              value={form.role}
              onChange={update('role')}
              className={inputClass}
              placeholder="Software Engineer"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Status"
              value={form.status}
              onChange={update('status')}
              options={STATUS_OPTIONS}
            />
            <Select
              label="Type"
              value={form.type}
              onChange={update('type')}
              options={TYPE_OPTIONS}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Location</label>
              <input
                type="text"
                value={form.location}
                onChange={update('location')}
                className={inputClass}
                placeholder="Remote"
              />
            </div>
            <div>
              <label className={labelClass}>Salary / CTC</label>
              <input
                type="text"
                value={form.salary}
                onChange={update('salary')}
                className={inputClass}
                placeholder="₹12 LPA"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Job URL</label>
            <input
              type="text"
              value={form.jobUrl}
              onChange={update('jobUrl')}
              className={inputClass}
              placeholder="https://..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Applied Date</label>
              <input
                type="date"
                value={form.appliedDate}
                onChange={update('appliedDate')}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Deadline Date</label>
              <input
                type="date"
                value={form.deadlineDate}
                onChange={update('deadlineDate')}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Notes</label>
            <textarea
              rows={4}
              value={form.notes}
              onChange={update('notes')}
              className={inputClass}
              placeholder="Any extra details..."
            />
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
      </div>
    </div>
  );
}
