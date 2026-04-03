import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { calendarApi } from '../../api/apiClient';

const CARD_BG = '#0F1929';
const BORDER = '#1E293B';

interface CalendarEvent {
  id: string;
  type: 'attendance' | 'leave' | 'holiday' | 'shift';
  title: string;
  date: string;
  end_date?: string;
  color: string;
  employee_id?: number;
}

export function ManagerCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const data = await calendarApi.team();
      setEvents(data.events || []);
    } catch (err) {
      console.error('Failed to fetch calendar events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return events.filter(event => {
      if (event.end_date) {
        return dateStr >= event.date && dateStr <= event.end_date;
      }
      return event.date === dateStr;
    });
  };

  const isToday = (date: Date) => {
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date) => {
    return selectedDate?.toDateString() === date.toDateString();
  };

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(new Date(year, month, i));
  }

  const selectedDateEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white text-2xl font-bold">Team Calendar</h2>
        <p className="text-[14px] mt-1" style={{ color: '#94A3B8' }}>
          View team attendance, leaves, and shifts
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 rounded-2xl p-5" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-white text-lg font-bold flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-cyan-400" />
              {monthNames[month]} {year}
            </h3>
            <div className="flex gap-2">
              <button
                onClick={prevMonth}
                className="p-2 rounded-lg transition-colors"
                style={{ background: 'rgba(0,201,167,0.1)', color: '#00C9A7' }}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextMonth}
                className="p-2 rounded-lg transition-colors"
                style={{ background: 'rgba(0,201,167,0.1)', color: '#00C9A7' }}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-7 gap-1 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-[12px] font-bold py-2" style={{ color: '#64748b' }}>
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((date, idx) => {
                  if (!date) {
                    return <div key={`empty-${idx}`} className="aspect-square" />;
                  }
                  const dayEvents = getEventsForDate(date);
                  return (
                    <button
                      key={date.toISOString()}
                      onClick={() => setSelectedDate(date)}
                      className="aspect-square rounded-xl p-1 flex flex-col items-center justify-center transition-all relative"
                      style={{
                        background: isSelected(date)
                          ? 'rgba(0,201,167,0.2)'
                          : isToday(date)
                            ? 'rgba(13,196,196,0.1)'
                            : 'rgba(255,255,255,0.02)',
                        border: isSelected(date)
                          ? '1px solid rgba(0,201,167,0.4)'
                          : isToday(date)
                            ? '1px solid rgba(13,196,196,0.3)'
                            : '1px solid transparent',
                      }}
                    >
                      <span
                        className="text-[14px] font-medium"
                        style={{ color: isToday(date) ? '#00C9A7' : '#fff' }}
                      >
                        {date.getDate()}
                      </span>
                      {dayEvents.length > 0 && (
                        <div className="flex gap-0.5 mt-0.5">
                          {dayEvents.slice(0, 3).map((event, i) => (
                            <div
                              key={i}
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ background: event.color }}
                            />
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div className="rounded-2xl p-5" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
          <h3 className="text-white text-lg font-bold mb-4">
            {selectedDate
              ? selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
              : 'Select a date'
            }
          </h3>

          {selectedDate ? (
            selectedDateEvents.length > 0 ? (
              <div className="space-y-3">
                {selectedDateEvents.map(event => (
                  <div
                    key={event.id}
                    className="p-3 rounded-xl"
                    style={{ background: `${event.color}15`, border: `1px solid ${event.color}30` }}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-2 h-2 rounded-full" style={{ background: event.color }} />
                      <span className="text-[11px] font-bold uppercase" style={{ color: event.color }}>
                        {event.type}
                      </span>
                    </div>
                    <p className="text-white text-[14px] font-medium">{event.title}</p>
                    {event.employee_id && (
                      <p className="text-[12px] mt-1" style={{ color: '#94A3B8' }}>
                        Employee #{event.employee_id}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-[14px] text-center py-8">No events for this date</p>
            )
          ) : (
            <p className="text-slate-500 text-[14px] text-center py-8">Click on a date to see events</p>
          )}

          <div className="mt-6 pt-4" style={{ borderTop: `1px solid ${BORDER}` }}>
            <h4 className="text-[13px] font-bold mb-3" style={{ color: '#64748b' }}>LEGEND</h4>
            <div className="space-y-2">
              {[
                { type: 'Late', color: '#f59e0b' },
                { type: 'Leave', color: '#8b5cf6' },
                { type: 'Holiday', color: '#10b981' },
              ].map(item => (
                <div key={item.type} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                  <span className="text-[13px]" style={{ color: '#94A3B8' }}>{item.type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
