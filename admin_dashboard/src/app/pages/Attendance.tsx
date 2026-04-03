import { useState, useEffect, useCallback } from 'react';
import { Download, Filter, Search, UserCheck, Clock, UserX, CalendarClock, Edit, Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { EditAttendanceModal } from '../components/EditAttendanceModal';
import { attendanceApi } from '../api/apiClient';

const CARD_BG = '#0a1628';
const BORDER  = '#0f2a45';

const DEPTS    = ['All', 'Engineering', 'Marketing', 'HR', 'Finance', 'Operations', 'Sales'];
const STATUSES = ['All', 'PRESENT', 'LATE', 'ABSENT', 'LEAVE'];

function DeleteConfirm({ name, onConfirm, onCancel }: { name: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
      <div className="rounded-2xl p-6 w-full max-w-sm shadow-2xl" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)' }}>
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <p className="text-white font-semibold">Delete Record</p>
            <p className="text-xs mt-0.5" style={{ color: '#4a7aa0' }}>This action cannot be undone.</p>
          </div>
        </div>
        <p className="text-slate-400 text-sm mb-6">
          Delete attendance record for <span className="text-white font-medium">{name}</span>?
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium text-slate-400"
            style={{ background: '#071424', border: `1px solid ${BORDER}` }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'linear-gradient(135deg,#dc2626,#b91c1c)' }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export function Attendance() {
  const todayStr = new Date().toISOString().split('T')[0];
  const [records, setRecords] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [dept, setDept]       = useState('All');
  const [status, setStatus]   = useState('All');
  const [date, setDate]       = useState(todayStr);

  // Modals
  const [editRecord, setEditRecord]     = useState<any | null>(null);
  const [deleteRecord, setDeleteRecord] = useState<any | null>(null);
  const [deletingId, setDeletingId]     = useState<number | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      let params = `?date=${date}`;
      if (search) params += `&search=${search}`;
      if (dept !== 'All') params += `&department=${dept}`;
      if (status !== 'All') params += `&status=${status}`;

      const [recordsData, summaryData] = await Promise.all([
        attendanceApi.list(params),
        attendanceApi.summary(`?date=${date}`),
      ]);

      setRecords(Array.isArray(recordsData) ? recordsData : recordsData.results || []);
      setSummary(summaryData);
    } catch (err) {
      console.error('Failed to fetch attendance:', err);
    } finally {
      setLoading(false);
    }
  }, [search, dept, status, date]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async () => {
    if (!deleteRecord) return;
    setDeletingId(deleteRecord.id);
    try {
      await attendanceApi.delete(deleteRecord.id);
      setRecords(prev => prev.filter(r => r.id !== deleteRecord.id));
    } catch {}
    setDeletingId(null);
    setDeleteRecord(null);
  };

  const statCards = [
    { label: 'Present',  value: summary?.present || 0, icon: UserCheck,    color: '#0dc4e0', bg: 'rgba(13,196,224,0.08)',  border: 'rgba(13,196,224,0.2)' },
    { label: 'Late',     value: summary?.late || 0,    icon: Clock,         color: '#f59e0b', bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.2)' },
    { label: 'Absent',   value: summary?.absent || 0,  icon: UserX,         color: '#ef4444', bg: 'rgba(239,68,68,0.08)',   border: 'rgba(239,68,68,0.2)'  },
    { label: 'On Leave', value: summary?.leave || 0,   icon: CalendarClock, color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)', border: 'rgba(139,92,246,0.2)' },
  ];

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-2xl font-bold tracking-tight">Attendance Management</h2>
          <p className="text-[14px] mt-1 font-medium" style={{ color: '#4a7aa0' }}>
            Daily attendance records — {date}
          </p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-[12px] text-[14px] font-semibold transition-all hover:brightness-110"
          style={{ background: CARD_BG, border: '1px solid #13324f', color: '#0dc4e0' }}
        >
          <Download className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
          Export Report
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {statCards.map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-[16px] px-5 py-4 flex items-center gap-4" style={{ background: s.bg, border: `1px solid ${s.border}` }}>
              <div className="w-12 h-12 rounded-[12px] flex items-center justify-center shrink-0" style={{ background: `${s.color}18`, border: `1px solid ${s.color}30` }}>
                <Icon className="w-6 h-6" style={{ color: s.color }} strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-white text-[32px] font-bold leading-none tracking-tighter">{s.value}</p>
                <p className="text-[13px] font-semibold mt-0.5" style={{ color: s.color }}>{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[16px] h-[16px]" style={{ color: '#4a7aa0' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search employee..."
            className="pl-[38px] pr-4 py-2.5 text-[13px] rounded-[10px] focus:outline-none transition-all"
            style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: '#cbd5e1', width: 220, height: 36 }}
          />
        </div>

        {/* Date Picker */}
        <div className="relative">
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="px-3 py-2.5 text-[13px] rounded-[10px] focus:outline-none font-medium cursor-pointer"
            style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: '#0dc4e0', height: 36, colorScheme: 'dark' }}
          />
        </div>

        {/* Dept filter */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <Filter className="w-4 h-4 shrink-0" style={{ color: '#4a7aa0' }} strokeWidth={1.5} />
          {DEPTS.map(d => (
            <button
              key={d}
              onClick={() => setDept(d)}
              className="px-3 py-1.5 text-[12px] rounded-lg font-medium transition-all"
              style={dept === d
                ? { background: 'rgba(13,196,224,0.15)', color: '#0dc4e0', border: '1px solid rgba(13,196,224,0.3)' }
                : { background: CARD_BG, color: '#4a7aa0', border: `1px solid ${BORDER}` }
              }
            >
              {d}
            </button>
          ))}
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-1.5">
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className="px-3 py-1.5 text-[12px] rounded-lg font-medium transition-all"
              style={status === s
                ? { background: 'rgba(13,196,224,0.15)', color: '#0dc4e0', border: '1px solid rgba(13,196,224,0.3)' }
                : { background: CARD_BG, color: '#4a7aa0', border: `1px solid ${BORDER}` }
              }
            >
              {s === 'All' ? 'All Statuses' : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden relative" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        {loading && (
          <div className="absolute inset-0 bg-[#0a1628]/50 flex items-center justify-center z-10 backdrop-blur-sm">
            <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr style={{ background: '#071424', borderBottom: `1px solid ${BORDER}` }}>
                {['Employee', 'Date', 'Check In', 'Check Out', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-5 py-3 text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: '#4a7aa0' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.length === 0 && !loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-20">
                    <div className="flex flex-col items-center gap-3">
                      <UserX className="w-10 h-10 text-slate-700" />
                      <p className="text-slate-500 font-medium">No records found for the current selection.</p>
                    </div>
                  </td>
                </tr>
              ) : records.map((rec, i) => (
                <tr
                  key={rec.id}
                  className="hover:bg-white/[0.02] transition-colors"
                  style={{ borderBottom: i < records.length - 1 ? `1px solid ${BORDER}` : 'none', opacity: deletingId === rec.id ? 0.4 : 1 }}
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold text-white shrink-0"
                        style={{ background: 'linear-gradient(135deg, #13324f, #0a1628)', border: '1px solid rgba(13,196,224,0.3)' }}
                      >
                        {rec.employee_name?.substring(0, 2).toUpperCase()}
                      </div>
                      <p className="text-slate-100 text-[14px] font-semibold">{rec.employee_name}</p>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-300">{rec.date}</td>
                  <td className="px-5 py-3.5 text-[14px] font-bold" style={{ color: rec.time ? '#ffffff' : '#4a7aa0' }}>
                    {rec.time?.slice(0,5) || '—'}
                  </td>
                  <td className="px-5 py-3.5 text-[14px]" style={{ color: rec.time_out ? '#ffffff' : '#4a7aa0' }}>
                    {rec.time_out?.slice(0,5) || '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={rec.status} showDot />
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditRecord(rec)}
                        className="p-2 rounded-lg text-slate-400 hover:text-cyan-400 transition-colors"
                        style={{ background: 'rgba(6,182,212,0.06)', border: '1px solid rgba(6,182,212,0.12)' }}
                        title="Edit"
                      >
                        <Edit className="w-[15px] h-[15px]" strokeWidth={1.5} />
                      </button>
                      <button
                        onClick={() => setDeleteRecord(rec)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                        style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.12)' }}
                        title="Delete"
                      >
                        <Trash2 className="w-[15px] h-[15px]" strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 flex items-center justify-between" style={{ borderTop: `1px solid ${BORDER}`, background: 'rgba(15,23,42,0.3)' }}>
          <p className="text-xs font-medium" style={{ color: '#4a7aa0' }}>
            Showing <span className="text-white font-bold">{records.length}</span> entries
          </p>
          <div className="flex items-center gap-1">
            <button className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold" style={{ background: '#0dc4e0', color: 'white' }}>
              1
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      {editRecord && (
        <EditAttendanceModal
          record={editRecord}
          onClose={() => setEditRecord(null)}
          onSaved={() => { fetchData(); setEditRecord(null); }}
        />
      )}
      {deleteRecord && (
        <DeleteConfirm
          name={deleteRecord.employee_name}
          onConfirm={handleDelete}
          onCancel={() => setDeleteRecord(null)}
        />
      )}
    </div>
  );
}
