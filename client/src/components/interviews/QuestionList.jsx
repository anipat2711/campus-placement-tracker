import { useState } from 'react';
import { useAddQuestion } from '../../hooks/useInterviews';

const DIFFICULTY_CONFIG = {
  easy: { label: 'Easy', className: 'bg-green-600 text-green-100' },
  medium: { label: 'Medium', className: 'bg-yellow-600 text-yellow-100' },
  hard: { label: 'Hard', className: 'bg-red-600 text-red-100' },
};

const inputClass =
  'w-full bg-[#171717] border border-white/20 text-white rounded-lg px-4 py-2.5 focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20 focus:outline-none transition-all';

function QuestionItem({ question }) {
  const [open, setOpen] = useState(false);
  const diff = DIFFICULTY_CONFIG[question.difficulty] || DIFFICULTY_CONFIG.medium;

  return (
    <div className="bg-[#171717] border border-white/10 rounded-lg p-3">
      <p className="font-medium text-white">{question.question}</p>

      <div className="flex flex-wrap items-center gap-2 mt-2">
        {question.topic && (
          <span className="bg-white/5 rounded px-2 py-0.5 text-xs text-gray-300">
            {question.topic}
          </span>
        )}
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${diff.className}`}>
          {diff.label}
        </span>
      </div>

      {question.yourAnswer && (
        <div className="mt-2">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="text-[#2ECC71] text-xs font-medium hover:underline"
          >
            {open ? 'Hide answer' : 'Your answer'}
          </button>
          {open && (
            <p className="mt-1 text-sm text-gray-300 whitespace-pre-wrap">{question.yourAnswer}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function QuestionList({ questions = [], interviewId, canAdd }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ question: '', topic: '', difficulty: 'medium', yourAnswer: '' });
  const addMutation = useAddQuestion();

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSave = () => {
    if (!form.question.trim()) return;
    addMutation.mutate(
      { id: interviewId, ...form },
      {
        onSuccess: () => {
          setForm({ question: '', topic: '', difficulty: 'medium', yourAnswer: '' });
          setShowForm(false);
        },
      }
    );
  };

  return (
    <div className="space-y-2">
      {questions.length === 0 ? (
        <p className="text-gray-500 text-sm">No questions logged yet.</p>
      ) : (
        questions.map((q, i) => <QuestionItem key={i} question={q} />)
      )}

      {canAdd && !showForm && (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="text-[#2ECC71] text-sm font-medium hover:underline"
        >
          + Add Question
        </button>
      )}

      {canAdd && showForm && (
        <div className="bg-[#171717] border border-white/10 rounded-lg p-3 space-y-3">
          <input
            type="text"
            value={form.question}
            onChange={update('question')}
            className={inputClass}
            placeholder="Question"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={form.topic}
              onChange={update('topic')}
              className={inputClass}
              placeholder="Topic"
            />
            <select value={form.difficulty} onChange={update('difficulty')} className={inputClass}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <textarea
            rows={3}
            value={form.yourAnswer}
            onChange={update('yourAnswer')}
            className={inputClass}
            placeholder="Your answer"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="bg-transparent border border-white/20 text-gray-300 hover:bg-white/5 rounded-lg px-3 py-1.5 text-sm transition-all"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={addMutation.isPending}
              className="bg-[#2ECC71] hover:bg-[#27AE60] text-white font-semibold rounded-lg px-3 py-1.5 text-sm transition-all disabled:opacity-60"
            >
              {addMutation.isPending ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
