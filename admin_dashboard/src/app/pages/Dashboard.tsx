import { useState, useEffect, useCallback } from 'react';
import {
  Users, UserCheck, Clock, CalendarClock, FileText,
  Bell, TrendingUp, WifiOff, RefreshCw, Edit, Trash2, AlertTriangle,
  CheckCircle, XCircle,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
  BarChart, Bar,
} from 'recharts';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { EditAttendanceModal } from '../components/EditAttendanceModal';
import {
  attendanceApi,
  employeesApi,
  leavesApi,
  notificationsApi,
} from '../api/apiClient';

const CARD_BG = '#0a1628';
const BORDER  = '#0f2a45';

// ─── Skeleton ──────────────────────────────────────────────────────
function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg ${className}`}
      style={{ background: 'linear-gradient(90deg,#0d1f3a 25%,#112540 50%,#0d1f3a 75%)' }}
    />
  );
}

// ─── Chart Card wrapper ────────────────────────────────────────────
function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-5" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
      <div className="mb-4">
        <h3 className="text-white text-sm font-semibold">{title}</h3>
        {subtitle && <p className="text-xs mt-0.5" style={{ color: '#4a7aa0' }}>{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

// ─── Tooltips ──────────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg p-3 shadow-2xl text-xs" style={{ background: '#071424', border: `1px solid ${BORDER}` }}>
      <p className="text-slate-300 font-medium mb-1.5">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: p.color }} />
          <span style={{ color: '#94a3b8' }}>{p.name}:</span>
          <span className="font-semibold text-white">{p.value}%</span>
        </p>
      ))}
    </div>
  );
};

const BarTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg p-3 shadow-2xl text-xs" style={{ background: '#071424', border: `1px solid ${BORDER}` }}>
      <p className="text-slate-300 font-medium mb-1">{label}</p>
      <p className="text-amber-400 font-semibold">{payload[0]?.value} incidents</p>
    </div>
  );
};

const PieTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg p-3 shadow-2xl text-xs" style={{ background: '#071424', border: `1px solid ${BORDER}` }}>
      <p className="font-semibold text-white">{payload[0].name}</p>
      <p style={{ color: payload[0].payload.color }}>{payload[0].value} requests</p>
    </div>
  );
};

// ─── Delete confirm ─────────────────────────────────────────────────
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
            <p className="text-xs mt-0.5" style={{ color: '#4a7aa0' }}>This action cannot be undone</p>
          </div>
        </div>
        <p className="text-slate-400 text-sm mb-6">
          Delete attendance record for <span className="text-white font-medium">{name}</span>?
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl text-sm font-medium text-slate-400" style={{ background: '#071424', border: `1px solid ${BORDER}` }}>
            Cancel
          </button>
          <button onClick={onConfirm} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: 'linear-gradient(135deg,#dc2626,#b91c1c)' }}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Dashboard ─────────────────────────────────────────────────
export function Dashboard() {
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(false);
  const [summary, setSummary]           = useState<any>(null);
  const [stats, setStats]               = useState<any>(null);
  const [monthlyTrend, setMonthlyTrend] = useState<any[]>([]);
  const [leaveDist, setLeaveDist]       = useState<any[]>([]);
  const [lateStats, setLateStats]       = useState<any[]>([]);
  const [recentLeaves, setRecentLeaves] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<any[]>([]);

  const [editRecord, setEditRecord]     = useState<any | null>(null);
  const [deleteRecord, setDeleteRecord] = useState<any | null>(null);
  const [deletingId, setDeletingId]     = useState<number | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    const today = new Date().toISOString().split('T')[0];
    try {
      const [summaryData, statsData, trendData, distData, lateData, leavesData, notifData, attendanceData] =
        await Promise.all([
          attendanceApi.summary(),
          employeesApi.stats(),
          attendanceApi.monthlyTrend(),
          leavesApi.distribution(),
          attendanceApi.lateByDept(),
          leavesApi.list('?limit=5'),
          notificationsApi.list(),
          attendanceApi.list(`?date=${today}&limit=8`),
        ]);

      setSummary(summaryData);
      setStats(statsData);
      setMonthlyTrend(trendData);
      setLeaveDist(distData);
      setLateStats(lateData);
      setRecentLeaves(Array.isArray(leavesData) ? leavesData.slice(0, 5) : leavesData.results?.slice(0, 5) || []);
      setNotifications(Array.isArray(notifData) ? notifData.slice(0, 4) : notifData.results?.slice(0, 4) || []);
      setTodayAttendance(Array.isArray(attendanceData) ? attendanceData.slice(0, 8) : attendanceData.results?.slice(0, 8) || []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleApprove = async (id: number) => {
    try { await leavesApi.approve(id); fetchData(); } catch {}
  };
  const handleReject = async (id: number) => {
    try { await leavesApi.reject(id); fetchData(); } catch {}
  };
  const confirmDelete = async () => {
    if (!deleteRecord) return;
    setDeletingId(deleteRecord.id);
    try {
      await attendanceApi.delete(deleteRecord.id);
      setTodayAttendance(prev => prev.filter(r => r.id !== deleteRecord.id));
    } catch {}
    setDeletingId(null);
    setDeleteRecord(null);
  };

  const kpiStats = [
    { title: 'Total Employees',  value: loading ? '—' : stats?.total_employees ?? 0,  icon: Users,         accent: 'cyan'    as const, sub: `${stats?.total_departments ?? 0} departments`, trend: '+3 this month', trendUp: true },
    { title: 'Present Today',    value: loading ? '—' : summary?.present ?? 0,         icon: UserCheck,     accent: 'emerald' as const, sub: `${summary?.attendance_rate ?? 0}% attendance` },
    { title: 'On Leave Today',   value: loading ? '—' : summary?.leave ?? 0,           icon: CalendarClock, accent: 'purple'  as const, sub: '4.9% of workforce' },
    { title: 'Late Employees',   value: loading ? '—' : summary?.late ?? 0,            icon: Clock,         accent: 'amber'   as const, sub: 'Arrived after shift start' },
    { title: 'Pending Requests', value: loading ? '—' : summary?.pending_leaves ?? 0,  icon: FileText,      accent: 'red'     as const, sub: 'Awaiting approval' },
  ];

  const notifUnread = notifications.filter((n: any) => !n.is_read).length;

  return (
    <div className="space-y-6">

      {/* Error Banner */}
      {error && (
        <div
          className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)' }}
        >
          <div className="flex items-center gap-2.5">
            <WifiOff className="w-4 h-4 text-red-400 shrink-0" />
            <p className="text-red-300 text-sm font-medium">Unable to connect to the server.</p>
          </div>
          <button
            onClick={fetchData}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-300 hover:text-white transition-colors"
            style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* Welcome banner */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-xl font-semibold">Dashboard Overview</h2>
          <p className="text-sm mt-0.5" style={{ color: '#4a7aa0' }}>
            Welcome back, Admin. Here's what's happening across your organization today.
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <span className="text-emerald-400 text-sm font-medium">
            {loading ? '—' : `${summary?.attendance_rate ?? 0}%`} Attendance Rate
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="rounded-xl p-5" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
                <Skeleton className="w-20 h-2 mb-3" />
                <Skeleton className="w-14 h-8 mb-2" />
                <Skeleton className="w-24 h-2" />
              </div>
            ))
          : kpiStats.map(s => <StatCard key={s.title} {...s} />)
        }
      </div>

      {/* Charts Row 1: Area + Pie */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-8">
          <ChartCard title="Monthly Attendance Trend" subtitle="Past 12 months — % of total workforce">
            {loading ? (
              <div className="flex items-end gap-1 h-60">
                {[60,80,55,90,70,85,65,75,88,72,78,92].map((h,i) => (
                  <Skeleton key={i} className="flex-1 rounded-t" style={{ height: `${h}%` } as any} />
                ))}
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={monthlyTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gPresent" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#22d3ee" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gLate" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gAbsent" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#0f2a45" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: '#3a6080', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#3a6080', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" domain={[0, 100]} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="present" name="Present" stroke="#22d3ee" strokeWidth={2}   fill="url(#gPresent)" dot={false} />
                    <Area type="monotone" dataKey="late"    name="Late"    stroke="#f59e0b" strokeWidth={1.5} fill="url(#gLate)"    dot={false} />
                    <Area type="monotone" dataKey="absent"  name="Absent"  stroke="#ef4444" strokeWidth={1.5} fill="url(#gAbsent)"  dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
                <div className="flex items-center gap-5 mt-2">
                  {[['#22d3ee','Present'],['#f59e0b','Late'],['#ef4444','Absent']].map(([c,l]) => (
                    <div key={l} className="flex items-center gap-1.5">
                      <span className="w-3 h-0.5 rounded-full inline-block" style={{ background: c }} />
                      <span className="text-xs" style={{ color: '#4a7aa0' }}>{l}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </ChartCard>
        </div>

        <div className="col-span-12 lg:col-span-4">
          <ChartCard title="Leave Type Distribution" subtitle="All requests this year">
            {loading ? (
              <div className="flex items-center justify-center h-48">
                <Skeleton className="w-32 h-32 rounded-full" />
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={leaveDist} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                      {leaveDist.map((entry, i) => <Cell key={i} fill={entry.color} stroke="transparent" />)}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-1">
                  {leaveDist.map(d => (
                    <div key={d.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
                        <span className="text-xs" style={{ color: '#94a3b8' }}>{d.name}</span>
                      </div>
                      <span className="text-xs font-medium text-white">{d.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </ChartCard>
        </div>
      </div>

      {/* Charts Row 2: Bar Chart + Notifications */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-6">
          <ChartCard title="Late Incidents by Department" subtitle="Current month breakdown">
            {loading ? (
              <div className="flex items-end gap-2 h-52">
                {[70,50,85,40,65].map((h,i) => <Skeleton key={i} className="flex-1 rounded-t" style={{ height: `${h}%` } as any} />)}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={lateStats} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                  <CartesianGrid stroke="#0f2a45" strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fill: '#3a6080', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="dept" type="category" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={75} />
                  <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(6,182,212,0.05)' }} />
                  <Bar dataKey="late" name="Late" radius={[0, 4, 4, 0]}>
                    {lateStats.map((_, i) => (
                      <Cell key={i} fill={i === 0 ? '#ef4444' : i === 1 ? '#f59e0b' : '#22d3ee'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        <div className="col-span-12 lg:col-span-6">
          <ChartCard title="Recent Notifications" subtitle={loading ? '—' : `${notifUnread} unread notifications`}>
            <div className="space-y-2">
              {loading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: 'rgba(15,42,69,0.3)' }}>
                      <Skeleton className="w-4 h-4 rounded-full shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <Skeleton className="w-full h-2.5 mb-1.5" />
                        <Skeleton className="w-20 h-2" />
                      </div>
                    </div>
                  ))
                : notifications.map((n: any) => {
                    const dotColor = n.notif_type === 'leave' ? '#22d3ee' : n.notif_type === 'attendance' ? '#f59e0b' : '#10b981';
                    return (
                      <div
                        key={n.id}
                        className="flex items-start gap-3 p-3 rounded-lg"
                        style={{
                          background: !n.is_read ? 'rgba(6,182,212,0.05)' : 'rgba(15,42,69,0.3)',
                          border: `1px solid ${!n.is_read ? 'rgba(6,182,212,0.15)' : 'transparent'}`,
                        }}
                      >
                        <div className="flex items-center gap-2 shrink-0 mt-0.5">
                          {!n.is_read && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />}
                          <Bell className="w-4 h-4" style={{ color: dotColor }} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-slate-300 text-xs leading-relaxed">{n.message}</p>
                          <p className="text-xs mt-1" style={{ color: '#3a6080' }}>
                            {new Date(n.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    );
                  })
              }
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Today's Attendance Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <div>
            <h3 className="text-white text-sm font-semibold">Today's Attendance</h3>
            <p className="text-xs mt-0.5" style={{ color: '#4a7aa0' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} — live records
            </p>
          </div>
          <a href="/attendance" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors font-medium">Manage all →</a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: '#071424' }}>
                {['Employee', 'Check In', 'Check Out', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#3a6080' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} style={{ borderBottom: `1px solid ${BORDER}` }}>
                      <td className="px-5 py-3.5"><div className="flex items-center gap-2.5"><Skeleton className="w-7 h-7 rounded-full shrink-0" /><Skeleton className="w-28 h-2.5" /></div></td>
                      <td className="px-5 py-3.5"><Skeleton className="w-14 h-2.5" /></td>
                      <td className="px-5 py-3.5"><Skeleton className="w-14 h-2.5" /></td>
                      <td className="px-5 py-3.5"><Skeleton className="w-20 h-5 rounded-full" /></td>
                      <td className="px-5 py-3.5"><Skeleton className="w-16 h-6 rounded-lg" /></td>
                    </tr>
                  ))
                : todayAttendance.length === 0
                ? (
                  <tr>
                    <td colSpan={5} className="text-center py-10">
                      <p className="text-sm font-medium" style={{ color: '#3a6080' }}>No attendance records for today yet.</p>
                    </td>
                  </tr>
                )
                : todayAttendance.map((rec, i) => (
                    <tr
                      key={rec.id}
                      className="hover:bg-white/[0.02] transition-colors"
                      style={{ borderBottom: i < todayAttendance.length - 1 ? `1px solid ${BORDER}` : 'none', opacity: deletingId === rec.id ? 0.4 : 1 }}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 text-cyan-400"
                            style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.25)' }}>
                            {rec.employee_name?.charAt(0) || 'U'}
                          </div>
                          <span className="text-slate-200 text-sm">{rec.employee_name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-sm font-medium" style={{ color: rec.time ? '#fff' : '#3a6080' }}>
                        {rec.time?.slice(0, 5) || '—'}
                      </td>
                      <td className="px-5 py-3.5 text-sm font-medium" style={{ color: rec.time_out ? '#fff' : '#3a6080' }}>
                        {rec.time_out?.slice(0, 5) || '—'}
                      </td>
                      <td className="px-5 py-3.5"><StatusBadge status={rec.status} showDot /></td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => setEditRecord(rec)} className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 transition-colors" style={{ background: 'rgba(6,182,212,0.06)', border: '1px solid rgba(6,182,212,0.12)' }} title="Edit">
                            <Edit className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                          <button onClick={() => setDeleteRecord(rec)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 transition-colors" style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.12)' }} title="Delete">
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Leave Requests Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <div>
            <h3 className="text-white text-sm font-semibold">Recent Leave Requests</h3>
            <p className="text-xs mt-0.5" style={{ color: '#4a7aa0' }}>Latest submissions awaiting review</p>
          </div>
          <a href="/leave-requests" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors font-medium">View all →</a>
        </div>
        <table className="w-full">
          <thead>
            <tr style={{ background: '#071424' }}>
              {['Employee', 'Department', 'Type', 'Date Range', 'Days', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#3a6080' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${BORDER}` }}>
                    {Array.from({ length: 7 }).map((_, j) => <td key={j} className="px-5 py-3.5"><Skeleton className="w-20 h-2.5" /></td>)}
                  </tr>
                ))
              : recentLeaves.map((req, i) => (
                  <tr key={req.id} style={{ borderBottom: i < recentLeaves.length - 1 ? `1px solid ${BORDER}` : 'none' }} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 text-cyan-400"
                          style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.25)' }}>
                          {req.employee_name?.charAt(0) || 'U'}
                        </div>
                        <span className="text-slate-200 text-sm">{req.employee_name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm" style={{ color: '#4a7aa0' }}>{req.department || req.employee_department || '—'}</td>
                    <td className="px-5 py-3.5 text-sm text-slate-300">{req.leave_type}</td>
                    <td className="px-5 py-3.5 text-sm" style={{ color: '#4a7aa0' }}>{req.start_date} → {req.end_date}</td>
                    <td className="px-5 py-3.5 text-sm text-slate-300">{req.duration}d</td>
                    <td className="px-5 py-3.5"><StatusBadge status={req.status} showDot /></td>
                    <td className="px-5 py-3.5">
                      {(req.status === 'PENDING' || req.status === 'Pending') ? (
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => handleApprove(req.id)} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium hover:opacity-90 transition-all" style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', border: '1px solid rgba(16,185,129,0.25)' }}>
                            <CheckCircle className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button onClick={() => handleReject(req.id)} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium hover:opacity-90 transition-all" style={{ background: 'rgba(239,68,68,0.08)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}>
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      ) : <span className="text-xs" style={{ color: '#3a6080' }}>—</span>}
                    </td>
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>

      {/* Modals */}
      {editRecord && (
        <EditAttendanceModal record={editRecord} onClose={() => setEditRecord(null)} onSaved={() => { fetchData(); setEditRecord(null); }} />
      )}
      {deleteRecord && (
        <DeleteConfirm name={deleteRecord.employee_name} onConfirm={confirmDelete} onCancel={() => setDeleteRecord(null)} />
      )}
    </div>
  );
}
