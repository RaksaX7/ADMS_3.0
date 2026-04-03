import { useState } from 'react';
import { Download, Filter, Search, Edit, UserCheck, Clock, UserX, CalendarClock } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { attendanceRecords } from '../data/mockData';

const CARD_BG = '#0a1628';
const BORDER  = '#0f2a45';
const DEPTS   = ['All', 'Engineering', 'Marketing', 'HR', 'Finance', 'Operations', 'Sales'];
const STATUSES= ['All', 'Present', 'Late', 'Absent', 'Leave'];

export function Attendance() {
  const [search, setSearch]   = useState('');
  const [dept, setDept]       = useState('All');
  const [status, setStatus]   = useState('All');
  const [date, setDate]       = useState('2026-02-28');

  const filtered = attendanceRecords.filter(r =>
    (dept === 'All' || r.dept === dept) &&
    (status === 'All' || r.status === status) &&
    (r.name.toLowerCase().includes(search.toLowerCase()))
  );

  const counts = {
    present: attendanceRecords.filter(r => r.status === 'Present').length,
    late:    attendanceRecords.filter(r => r.status === 'Late').length,
    absent:  attendanceRecords.filter(r => r.status === 'Absent').length,
    leave:   attendanceRecords.filter(r => r.status === 'Leave').length,
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-xl font-semibold">Attendance Management</h2>
          <p className="text-sm mt-0.5" style={{ color: '#4a7aa0' }}>
            Daily attendance records — {date}
          </p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all"
          style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: '#22d3ee' }}
        >
          <Download className="w-4 h-4" />
          Export Report
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Present',  value: counts.present, icon: UserCheck, color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)' },
          { label: 'Late',     value: counts.late,    icon: Clock,     color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.2)' },
          { label: 'Absent',   value: counts.absent,  icon: UserX,     color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.2)' },
          { label: 'On Leave', value: counts.leave,   icon: CalendarClock, color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.2)' },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-xl p-4 flex items-center gap-4"
              style={{ background: s.bg, border: `1px solid ${s.border}` }}>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `rgba(${s.color === '#10b981' ? '16,185,129' : s.color === '#f59e0b' ? '245,158,11' : s.color === '#ef4444' ? '239,68,68' : '139,92,246'},0.2)` }}>
                <Icon className="w-5 h-5" style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-xs font-medium" style={{ color: s.color }}>{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: '#3a6080' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search employee…"
            className="pl-9 pr-4 py-2 text-sm rounded-lg focus:outline-none"
            style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: '#cbd5e1', width: 220 }}
          />
        </div>

        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg focus:outline-none"
          style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: '#94a3b8' }}
        />

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5" style={{ color: '#3a6080' }} />
          {DEPTS.map(d => (
            <button
              key={d}
              onClick={() => setDept(d)}
              className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
              style={dept === d
                ? { background: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: '1px solid rgba(6,182,212,0.3)' }
                : { background: CARD_BG, color: '#4a7aa0', border: `1px solid ${BORDER}` }
              }
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
              style={status === s
                ? { background: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: '1px solid rgba(6,182,212,0.3)' }
                : { background: CARD_BG, color: '#4a7aa0', border: `1px solid ${BORDER}` }
              }
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: '#071424' }}>
              {['Employee', 'Department', 'Date', 'Check In', 'Check Out', 'Work Hours', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#3a6080' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-16" style={{ color: '#3a6080' }}>
                  No attendance records match your filters.
                </td>
              </tr>
            ) : filtered.map((rec, i) => (
              <tr
                key={rec.id}
                className="hover:bg-white/[0.02] transition-colors"
                style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${BORDER}` : 'none' }}
              >
                <td className="px-5 py-3.5">
                  <p className="text-slate-200 text-sm font-medium">{rec.name}</p>
                </td>
                <td className="px-5 py-3.5 text-sm" style={{ color: '#4a7aa0' }}>{rec.dept}</td>
                <td className="px-5 py-3.5 text-sm" style={{ color: '#4a7aa0' }}>{rec.date}</td>
                <td className="px-5 py-3.5">
                  <span className={`text-sm font-medium ${rec.checkIn === '—' ? 'text-slate-600' : 'text-slate-200'}`}>
                    {rec.checkIn}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`text-sm ${rec.checkOut === '—' ? 'text-slate-600' : 'text-slate-300'}`}>
                    {rec.checkOut}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`text-sm font-medium ${rec.workHours === '—' ? 'text-slate-600' : 'text-cyan-400'}`}>
                    {rec.workHours}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={rec.status} showDot />
                </td>
                <td className="px-5 py-3.5">
                  <button
                    className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 transition-colors"
                    style={{ background: 'rgba(16,185,129,0.05)' }}
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="px-5 py-3 flex items-center justify-between" style={{ borderTop: `1px solid ${BORDER}` }}>
          <p className="text-xs" style={{ color: '#3a6080' }}>
            Showing {filtered.length} of {attendanceRecords.length} records
          </p>
          <p className="text-xs" style={{ color: '#3a6080' }}>
            Attendance Rate:{' '}
            <span className="text-emerald-400 font-semibold">
              {Math.round((counts.present / attendanceRecords.length) * 100)}%
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
