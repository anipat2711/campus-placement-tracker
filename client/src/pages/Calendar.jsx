import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useUpcomingInterviews } from '../hooks/useInterviews';
import { useApplications } from '../hooks/useApplications';
import CalendarView from '../components/calendar/CalendarView';

function formatShort(value) {
  return new Date(value).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export default function Calendar() {
  const { data: interviewsRes } = useUpcomingInterviews();
  const { data: appsRes } = useApplications();

  const interviews = interviewsRes?.data?.data ?? [];
  const applications = appsRes?.data?.data ?? [];

  const events = useMemo(() => {
    const interviewEvents = interviews
      .filter((iv) => iv.scheduledDate)
      .map((iv) => ({
        id: `interview-${iv._id}`,
        date: new Date(iv.scheduledDate),
        type: 'interview',
        title: iv.applicationId?.company || 'Interview',
        details: {
          company: iv.applicationId?.company,
          role: iv.applicationId?.role,
          roundType: iv.roundType,
          scheduledDate: iv.scheduledDate,
          platform: iv.platform,
        },
      }));

    const deadlineEvents = applications
      .filter((app) => app.deadlineDate)
      .map((app) => ({
        id: `deadline-${app._id}`,
        date: new Date(app.deadlineDate),
        type: 'deadline',
        title: app.company,
        details: {
          company: app.company,
          role: app.role,
          deadlineDate: app.deadlineDate,
        },
      }));

    return [...interviewEvents, ...deadlineEvents];
  }, [interviews, applications]);

  const upcomingThisWeek = useMemo(() => {
    const now = new Date();
    const weekEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return events
      .filter((ev) => ev.date >= now && ev.date <= weekEnd)
      .sort((a, b) => a.date - b.date);
  }, [events]);

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div>
      <div className="flex items-baseline justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Calendar</h1>
        <span className="text-gray-400 text-sm">{todayLabel}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CalendarView events={events} />
        </div>

        <div className="bg-[#252525] rounded-xl border border-white/10 p-4 h-fit">
          <h3 className="text-white font-semibold mb-3">Upcoming This Week</h3>
          {upcomingThisWeek.length === 0 ? (
            <p className="text-gray-500 text-sm">Nothing scheduled in the next 7 days.</p>
          ) : (
            <div className="space-y-2">
              {upcomingThisWeek.map((ev) => (
                <Link
                  key={ev.id}
                  to={ev.type === 'interview' ? '/interviews' : '/applications'}
                  className="block bg-[#171717] border border-white/10 rounded-lg p-3 hover:border-white/20 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                        ev.type === 'interview'
                          ? 'bg-purple-600/30 text-purple-300'
                          : 'bg-red-600/30 text-red-300'
                      }`}
                    >
                      {ev.type === 'interview' ? 'Interview' : 'Deadline'}
                    </span>
                    <span className="text-gray-400 text-xs">{formatShort(ev.date)}</span>
                  </div>
                  <p className="text-white text-sm font-medium mt-1 truncate">{ev.details.company}</p>
                  {ev.details.role && (
                    <p className="text-gray-500 text-xs truncate">{ev.details.role}</p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
