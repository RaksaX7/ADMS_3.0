import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, Edit, Trash2, X, Star, Loader2, CalendarHeart, Palmtree, Users } from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { StatCard } from '../components/StatCard';

const CARD_BG   = '#0a1628';
const BORDER    = '#0f2a45';
const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAY_NAMES   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export function HolidayCalendar() {
  const [currentDate, setCurrentDate]   = useState(new Date());
  const [holidays, setHolidays]         = useState<any[]>([]);
  const [stats, setStats]               = useState<any>(null);
  const [loading, setLoading]           = useState(true);
  const [showModal, setShowModal]        = useState(false);
  const [editHoliday, setEditHoliday]   = useState<any | null>(null);
  
  const [newName, setNewName]           = useState('');
  const [newDate, setNewDate]           = useState('');
  const [newType, setNewType]           = useState<'Public' | 'Company'>('Public');
  const [newDesc, setNewDesc]           = useState('');

  const year  = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const fetchHolidays = async () => {
    setLoading(true);
    try {
      const data = await adminApi.holidayManagement.list(`?year=${year}`);
      const hols = Array.isArray(data) ? data : (data.results || []);
      setHolidays(hols);
      
      const pub = hols.filter((h: any) => h.type?.toUpperCase() === 'PUBLIC').length;
      const comp = hols.filter((h: any) => h.type?.toUpperCase() === 'COMPANY').length;
      const t = new Date();
      const upcoming = hols.filter((h: any) => { try { return new Date(h.date) >= t; } catch { return false; } }).length;
      
      setStats({
        total_holidays: hols.length,
        public_holidays: pub,
        company_holidays: comp,
        upcoming_holidays: upcoming
      });
    } catch (err) {
      console.error('Failed to fetch holidays:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays();
  }, [year]);

  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthHolidays = holidays.filter(h => {
    const d = new Date(h.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  const getHolidayForDay = (day: number): any | undefined => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return holidays.find(h => h.date === dateStr);
  };

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const openAdd = () => {
    setEditHoliday(null);
    setNewName(''); setNewDate(''); setNewType('Public'); setNewDesc('');
    setShowModal(true);
  };

  const openEdit = (h: any) => {
    setEditHoliday(h);
    setNewName(h.name); setNewDate(h.date); setNewType(h.type as any); setNewDesc(h.description || '');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!newName || !newDate) return;
    try {
      const payload = { name: newName, date: newDate, type: newType, description: newDesc };
      if (editHoliday) {
        await adminApi.holidayManagement.update(editHoliday.id, payload);
      } else {
        await adminApi.holidayManagement.create(payload);
      }
      fetchHolidays();
      setShowModal(false);
    } catch (err) {
      console.error('Failed to save holiday:', err);
    }
  };

  const handleRemove = async (id: number) => {
    try {
      await adminApi.holidayManagement.delete(id);
      fetchHolidays();
    } catch (err) {
      console.error('Failed to delete holiday:', err);
    }
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const today = new Date();
  const isToday = (day: number) =>
    today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-xl font-semibold">Holiday Calendar</h2>
          <p className="text-sm mt-0.5" style={{ color: '#4a7aa0' }}>
            Manage public and company holidays for {year}
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white hover:opacity-90 transition-all"
          style={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)' }}
        >
          <Plus className="w-4 h-4" />
          Add Holiday
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard title="Total Holidays" value={stats.total_holidays} icon={Palmtree} accent="cyan" />
          <StatCard title="Upcoming Holidays" value={stats.upcoming_holidays} icon={CalendarHeart} accent="emerald" />
          <StatCard title="Company vs Public" value={`${stats.company_holidays} / ${stats.public_holidays}`} icon={Users} accent="purple" />
        </div>
      )}

      <div className="grid grid-cols-12 gap-5 min-h-[500px] relative">
        {loading && (
          <div className="absolute inset-0 bg-[#050c1e]/40 backdrop-blur-sm flex items-center justify-center z-20 rounded-xl">
            <Loader2 className="w-10 h-10 text-cyan-500 animate-spin" />
          </div>
        )}

        {/* Calendar */}
        <div className="col-span-8 rounded-xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
          {/* Month Nav */}
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid ${BORDER}` }}>
            <button
              onClick={prevMonth}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
              style={{ background: '#071424', border: `1px solid ${BORDER}` }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h3 className="text-white font-semibold">
              {MONTH_NAMES[month]} {year}
            </h3>
            <button
              onClick={nextMonth}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
              style={{ background: '#071424', border: `1px solid ${BORDER}` }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7">
            {DAY_NAMES.map(d => (
              <div key={d} className="text-center py-2 text-xs font-semibold uppercase tracking-wider" style={{ color: '#3a6080' }}>
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7" style={{ borderTop: `1px solid ${BORDER}` }}>
            {cells.map((day, idx) => {
              const holiday = day ? getHolidayForDay(day) : undefined;
              const isWeekend = (idx % 7 === 0 || idx % 7 === 6);
              return (
                <div
                  key={idx}
                  className="relative min-h-20 p-2"
                  style={{
                    borderRight: (idx + 1) % 7 !== 0 ? `1px solid ${BORDER}` : 'none',
                    borderBottom: idx < cells.length - 7 ? `1px solid ${BORDER}` : 'none',
                    background: holiday
                      ? holiday.type === 'Public' ? 'rgba(6,182,212,0.05)' : 'rgba(139,92,246,0.05)'
                      : isWeekend ? 'rgba(255,255,255,0.01)' : 'transparent',
                  }}
                >
                  {day && (
                    <>
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
                          isToday(day) ? 'bg-cyan-500 text-white' : isWeekend ? 'text-slate-600' : 'text-slate-400'
                        }`}
                      >
                        {day}
                      </span>
                      {holiday && (
                        <div
                          className="mt-1 px-1.5 py-0.5 rounded text-[10px] leading-tight"
                          style={{
                            background: holiday.type === 'Public' ? 'rgba(6,182,212,0.2)' : 'rgba(139,92,246,0.2)',
                            color: holiday.type === 'Public' ? '#22d3ee' : '#a78bfa',
                          }}
                        >
                          {holiday.name}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Holiday List */}
        <div className="col-span-4 space-y-4">
          <div className="rounded-xl p-4" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">Legend</h4>
            <div className="space-y-2">
              {[
                { color: '#22d3ee', bg: 'rgba(6,182,212,0.15)', label: 'Public Holiday' },
                { color: '#a78bfa', bg: 'rgba(139,92,246,0.15)', label: 'Company Holiday' },
              ].map(l => (
                <div key={l.label} className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded" style={{ background: l.bg, border: `1px solid ${l.color}40` }} />
                  <span className="text-xs text-slate-400">{l.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
            <div className="px-4 py-3" style={{ borderBottom: `1px solid ${BORDER}` }}>
              <h4 className="text-white text-sm font-semibold">
                {MONTH_NAMES[month]} Holidays
              </h4>
              <p className="text-xs mt-0.5" style={{ color: '#4a7aa0' }}>
                {monthHolidays.length} holiday{monthHolidays.length !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
              {monthHolidays.length === 0 ? (
                <p className="text-center py-6 text-xs" style={{ color: '#3a6080' }}>
                  No holidays this month
                </p>
              ) : monthHolidays.map(h => (
                <div
                  key={h.id}
                  className="flex items-start gap-2 p-2.5 rounded-lg"
                  style={{ background: '#071424', border: `1px solid ${BORDER}` }}
                >
                  <Star
                    className="w-3.5 h-3.5 mt-0.5 shrink-0"
                    style={{ color: h.type === 'Public' ? '#22d3ee' : '#a78bfa' }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-200 text-xs font-medium">{h.name}</p>
                    <p className="text-xs mt-0.5" style={{ color: '#3a6080' }}>{h.date}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => openEdit(h)} className="p-1 rounded text-slate-500 hover:text-cyan-400 transition-colors">
                      <Edit className="w-3 h-3" />
                    </button>
                    <button onClick={() => handleRemove(h.id)} className="p-1 rounded text-slate-500 hover:text-red-400 transition-colors">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(5,12,30,0.9)' }}>
          <div className="w-full max-w-md rounded-2xl shadow-2xl" style={{ background: '#0a1628', border: `1px solid ${BORDER}` }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: `1px solid ${BORDER}` }}>
              <h3 className="text-white font-semibold">{editHoliday ? 'Edit Holiday' : 'Add Holiday'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Holiday Name</label>
                <input
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="e.g. Independence Day"
                  className="w-full px-3 py-2.5 text-sm rounded-lg focus:outline-none text-slate-200"
                  style={{ background: '#071424', border: `1px solid ${BORDER}` }}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Date</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={e => setNewDate(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg focus:outline-none text-slate-200"
                    style={{ background: '#071424', border: `1px solid ${BORDER}` }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Type</label>
                  <select
                    value={newType}
                    onChange={e => setNewType(e.target.value as any)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg focus:outline-none text-slate-200"
                    style={{ background: '#071424', border: `1px solid ${BORDER}` }}
                  >
                    <option>Public</option>
                    <option>Company</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Description</label>
                <input
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="Brief description…"
                  className="w-full px-3 py-2.5 text-sm rounded-lg focus:outline-none text-slate-200"
                  style={{ background: '#071424', border: `1px solid ${BORDER}` }}
                />
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4" style={{ borderTop: `1px solid ${BORDER}` }}>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-lg text-sm text-slate-400"
                style={{ background: '#071424', border: `1px solid ${BORDER}` }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium text-white hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)' }}
              >
                {editHoliday ? 'Save Changes' : 'Add Holiday'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
