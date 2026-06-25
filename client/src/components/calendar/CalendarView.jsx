import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const ROUND_TYPE_LABELS = {
  phone: 'Phone',
  technical: 'Technical',
  dsa: 'DSA',
  system_design: 'System Design',
  hr: 'HR',
  behavioral: 'Behavioral',
  group_discussion: 'Group Discussion',
};

function dateKey(d) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function formatTime(value) {
  if (!value) return '';
  // toLocaleString() renders the stored UTC instant in the user's local timezone.
  return new Date(value).toLocaleString();
}

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function CalendarView({ events = [] }) {
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  const today = new Date();

  // Group events by local calendar day for quick lookup.
  const eventsByDay = useMemo(() => {
    const map = {};
    for (const ev of events) {
      const d = ev.date instanceof Date ? ev.date : new Date(ev.date);
      const key = dateKey(d);
      (map[key] = map[key] || []).push(ev);
    }
    return map;
  }, [events]);

  // Build the 42-cell grid starting on the Sunday on/before the 1st.
  const cells = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const startWeekday = new Date(year, month, 1).getDay();
    const gridStart = new Date(year, month, 1 - startWeekday);
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      return d;
    });
  }, [currentMonth]);

  const goPrev = () => setCurrentMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1));
  const goNext = () => setCurrentMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1));

  const selectedEvents = selectedDate ? eventsByDay[dateKey(selectedDate)] || [] : [];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">
          {MONTH_NAMES[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous month"
            className="bg-[#252525] hover:bg-[#2E2E2E] rounded-lg p-2 text-white transition-colors"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next month"
            className="bg-[#252525] hover:bg-[#2E2E2E] rounded-lg p-2 text-white transition-colors"
          >
            ›
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((w) => (
          <div key={w} className="text-gray-500 text-xs uppercase text-center py-1">
            {w}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const dayEvents = eventsByDay[dateKey(cell)] || [];
          const inMonth = cell.getMonth() === currentMonth.getMonth();
          const isToday = isSameDay(cell, today);
          const isSelected = selectedDate && isSameDay(cell, selectedDate);

          const classes = [
            'min-h-[80px] border rounded-md p-1 cursor-pointer transition-colors',
            isToday ? 'border-[#2ECC71] bg-[#2ECC71]/10' : 'border-white/5',
            isSelected ? 'bg-[#2ECC71]/20' : isToday ? '' : 'bg-[#252525]',
            'hover:border-[#2ECC71]/30',
            inMonth ? '' : 'opacity-30',
          ].join(' ');

          return (
            <div key={dateKey(cell)} className={classes} onClick={() => setSelectedDate(cell)}>
              <div className="text-sm text-white">{cell.getDate()}</div>

              <div className="mt-1 space-y-0.5">
                {dayEvents.slice(0, 2).map((ev) => (
                  <div
                    key={ev.id}
                    className={`truncate rounded px-1 py-0.5 text-xs ${
                      ev.type === 'interview'
                        ? 'bg-purple-600/30 text-purple-300'
                        : 'bg-red-600/30 text-red-300'
                    }`}
                    title={ev.title}
                  >
                    {ev.title}
                  </div>
                ))}
                {dayEvents.length > 2 && (
                  <div className="text-[10px] text-gray-400 px-1">+{dayEvents.length - 2} more</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail panel */}
      {selectedDate && (
        <div className="mt-4 bg-[#252525] rounded-xl border border-white/10 p-4">
          <h3 className="text-white font-semibold mb-3">
            {selectedDate.toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </h3>

          {selectedEvents.length === 0 ? (
            <p className="text-gray-500 text-sm">No events on this day.</p>
          ) : (
            <div className="space-y-2">
              {selectedEvents.map((ev) => {
                const d = ev.details || {};
                const isInterview = ev.type === 'interview';
                return (
                  <div
                    key={ev.id}
                    className="flex items-start justify-between gap-3 bg-[#171717] border border-white/10 rounded-lg p-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                            isInterview
                              ? 'bg-purple-600/30 text-purple-300'
                              : 'bg-red-600/30 text-red-300'
                          }`}
                        >
                          {isInterview ? 'Interview' : 'Deadline'}
                        </span>
                        <span className="text-white font-medium">{d.company}</span>
                      </div>
                      <p className="text-gray-400 text-sm mt-1">{d.role}</p>
                      {isInterview ? (
                        <p className="text-gray-500 text-xs mt-1">
                          {ROUND_TYPE_LABELS[d.roundType] || d.roundType}
                          {d.scheduledDate ? ` · ${formatTime(d.scheduledDate)}` : ''}
                          {d.platform ? ` · ${d.platform}` : ''}
                        </p>
                      ) : (
                        <p className="text-gray-500 text-xs mt-1">Due {formatDate(d.deadlineDate)}</p>
                      )}
                    </div>

                    <Link
                      to={isInterview ? '/interviews' : '/applications'}
                      className="text-[#2ECC71] hover:text-[#27AE60] text-sm font-medium whitespace-nowrap"
                    >
                      View
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
