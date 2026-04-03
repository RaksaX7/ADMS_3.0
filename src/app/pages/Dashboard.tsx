import {
  Users,
  UserCheck,
  CalendarOff,
  AlarmClock,
  ClipboardList,
  TrendingUp,
  UserX,
  CalendarCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const stats = [
  {
    label: "TOTAL EMPLOYEES",
    value: 247,
    sub: "20 departments",
    trend: "+3 this month",
    trendUp: true,
    icon: Users,
    color: "#2dd4bf",
    glow: "rgba(45,212,191,0.12)",
    border: "rgba(45,212,191,0.2)",
  },
  {
    label: "PRESENT TODAY",
    value: 198,
    sub: "80.2% attendance",
    trend: null,
    trendUp: null,
    icon: UserCheck,
    color: "#4ade80",
    glow: "rgba(74,222,128,0.12)",
    border: "rgba(74,222,128,0.2)",
  },
  {
    label: "ON LEAVE TODAY",
    value: 12,
    sub: "4.9% of workforce",
    trend: null,
    trendUp: null,
    icon: CalendarOff,
    color: "#c084fc",
    glow: "rgba(192,132,252,0.12)",
    border: "rgba(192,132,252,0.2)",
  },
  {
    label: "LATE EMPLOYEES",
    value: 15,
    sub: "Arrived after 9:15",
    trend: null,
    trendUp: null,
    icon: AlarmClock,
    color: "#fbbf24",
    glow: "rgba(251,191,36,0.12)",
    border: "rgba(251,191,36,0.2)",
  },
  {
    label: "PENDING REQUESTS",
    value: 4,
    sub: "Awaiting approval",
    trend: null,
    trendUp: null,
    icon: ClipboardList,
    color: "#f87171",
    glow: "rgba(248,113,113,0.12)",
    border: "rgba(248,113,113,0.2)",
  },
];

const attendanceTrend = [
  { month: "Mar", rate: 88 },
  { month: "Apr", rate: 82 },
  { month: "May", rate: 91 },
  { month: "Jun", rate: 79 },
  { month: "Jul", rate: 85 },
  { month: "Aug", rate: 88 },
  { month: "Sep", rate: 92 },
  { month: "Oct", rate: 87 },
  { month: "Nov", rate: 83 },
  { month: "Dec", rate: 90 },
  { month: "Jan", rate: 78 },
  { month: "Feb", rate: 80 },
];

const leaveTypes = [
  { name: "Annual Leave", value: 42, color: "#2dd4bf" },
  { name: "Sick Leave", value: 28, color: "#c084fc" },
  { name: "Unpaid Leave", value: 12, color: "#f87171" },
  { name: "Maternity/Paternity", value: 8, color: "#fbbf24" },
  { name: "Other", value: 10, color: "#60a5fa" },
];

const recentActivity = [
  { name: "Alice Johnson", dept: "Engineering", status: "Present", time: "08:52 AM", statusColor: "#4ade80" },
  { name: "Bob Martinez", dept: "Marketing", status: "Late", time: "09:34 AM", statusColor: "#fbbf24" },
  { name: "Carol White", dept: "HR", status: "Present", time: "08:47 AM", statusColor: "#4ade80" },
  { name: "David Kim", dept: "Finance", status: "On Leave", time: "—", statusColor: "#c084fc" },
  { name: "Eva Nguyen", dept: "Design", status: "Present", time: "08:59 AM", statusColor: "#4ade80" },
];

export function Dashboard() {
  const [absentList, setAbsentList] = useState<any[]>([]);
  const [leaveCalendar, setLeaveCalendar] = useState<any[]>([]);

  useEffect(() => {
    // Attempt to fetch live absentee data
    axios.get('/admin_api/v1/dashboard/absent-list/', {
      headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
    })
    .then(res => setAbsentList(res.data))
    .catch(() => {
        // Silent catch for missing auth/backend
    });

    // Fetch leave calendar feed
    axios.get('/admin_api/v1/dashboard/leave-calendar/', {
      headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
    })
    .then(res => setLeaveCalendar(res.data))
    .catch(() => {});
  }, []);

  return (
    <div className="px-6 py-6 space-y-6">
      {/* ── PAGE HEADER ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-white" style={{ fontSize: 22, fontWeight: 700 }}>
            Dashboard Overview
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Welcome back, Admin. Here's what's happening across your organization today.
          </p>
        </div>
        {/* Attendance badge */}
        <div
          className="flex items-center gap-2 px-4 py-2 rounded-xl flex-shrink-0"
          style={{ background: "rgba(45,212,191,0.08)", border: "1px solid rgba(45,212,191,0.2)" }}
        >
          <TrendingUp className="text-teal-400" style={{ width: 16, height: 16 }} />
          <span className="text-teal-400 text-sm" style={{ fontWeight: 600 }}>
            80.2% Attendance Rate
          </span>
        </div>
      </div>

      {/* ── STAT CARDS ── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="relative overflow-hidden rounded-xl p-4 transition-transform hover:-translate-y-0.5"
              style={{
                background: "#111827",
                border: `1px solid ${s.border}`,
                boxShadow: `0 0 20px ${s.glow}`,
              }}
            >
              {/* Watermark icon */}
              <Icon
                className="absolute -right-3 -bottom-3 opacity-10"
                style={{ width: 72, height: 72, color: s.color }}
              />
              {/* Label row */}
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs tracking-widest" style={{ color: s.color, fontWeight: 700, letterSpacing: "0.08em" }}>
                  {s.label}
                </p>
                <Icon style={{ width: 16, height: 16, color: s.color, opacity: 0.8, flexShrink: 0 }} />
              </div>
              {/* Number */}
              <p className="text-white mb-1" style={{ fontSize: 36, fontWeight: 800, lineHeight: 1 }}>
                {s.value}
              </p>
              {/* Sub */}
              <p className="text-slate-400 text-xs mt-2">{s.sub}</p>
              {/* Trend */}
              {s.trend && (
                <p className="text-xs mt-2 flex items-center gap-1" style={{ color: "#4ade80", fontWeight: 600 }}>
                  <TrendingUp style={{ width: 12, height: 12 }} />
                  {s.trend}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* ── CHARTS ROW ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Monthly Attendance Trend */}
        <div
          className="lg:col-span-2 rounded-xl p-5"
          style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="mb-4">
            <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>
              Monthly Attendance Trend
            </h3>
            <p className="text-slate-500 text-xs mt-0.5">Past 12 months — % of total workforce</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={attendanceTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="attendanceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff" }}
                formatter={(v: number) => [`${v}%`, "Attendance"]}
              />
              <Area
                type="monotone"
                dataKey="rate"
                stroke="#2dd4bf"
                strokeWidth={2}
                fill="url(#attendanceGrad)"
                dot={{ fill: "#2dd4bf", r: 3 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Leave Type Distribution */}
        <div
          className="rounded-xl p-5"
          style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="mb-4">
            <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>
              Leave Type Distribution
            </h3>
            <p className="text-slate-500 text-xs mt-0.5">All requests this year</p>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={leaveTypes}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                paddingAngle={3}
                dataKey="value"
              >
                {leaveTypes.map((entry) => (
                  <Cell key={`cell-${entry.name}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff" }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {leaveTypes.map((lt) => (
              <div key={lt.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: lt.color }} />
                  <span className="text-slate-400 text-xs">{lt.name}</span>
                </div>
                <span className="text-slate-300 text-xs" style={{ fontWeight: 600 }}>{lt.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RECENT ACTIVITY ── */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>
            Today's Attendance Activity
          </h3>
          <p className="text-slate-500 text-xs mt-0.5">Real-time check-in status</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: "rgba(255,255,255,0.02)" }}>
                {["Employee", "Department", "Status", "Time In"].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-slate-500 text-xs" style={{ fontWeight: 600 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentActivity.map((row) => (
                <tr
                  key={row.name}
                  style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
                  className="hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-5 py-3 text-white text-sm" style={{ fontWeight: 500 }}>{row.name}</td>
                  <td className="px-5 py-3 text-slate-400 text-sm">{row.dept}</td>
                  <td className="px-5 py-3">
                    <span
                      className="px-2.5 py-1 rounded-full text-xs"
                      style={{
                        background: `${row.statusColor}18`,
                        color: row.statusColor,
                        fontWeight: 600,
                      }}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-400 text-sm">{row.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── LOWER PANELS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* ── ABSENT LIST ── */}
        <div
          className="rounded-xl overflow-hidden flex flex-col"
          style={{ background: "#111827", border: "1px solid rgba(248,113,113,0.2)", boxShadow: "0 0 20px rgba(248,113,113,0.05)" }}
        >
          <div className="px-5 py-4 flex items-center justify-between flex-shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-2">
            <UserX className="w-5 h-5 text-red-400" />
            <div>
              <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>
                Absent List
              </h3>
              <p className="text-slate-500 text-xs mt-0.5">Employees currently marked absent today</p>
            </div>
          </div>
          <span className="bg-red-500/10 text-red-500 px-3 py-1 rounded-full text-xs font-semibold">
            {absentList.length} Absent
          </span>
        </div>
        <div className="overflow-x-auto">
          {absentList.length === 0 ? (
             <div className="text-center py-6 text-slate-500 text-sm">No absent employees today.</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr style={{ background: "rgba(255,255,255,0.02)" }}>
                  {["Employee", "Department", "Status", "Contact"].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-slate-500 text-xs" style={{ fontWeight: 600 }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {absentList.map((row, idx) => (
                  <tr
                    key={idx}
                    style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-5 py-3 text-white text-sm" style={{ fontWeight: 500 }}>{row.name}</td>
                    <td className="px-5 py-3 text-slate-400 text-sm">{row.department || 'Unassigned'}</td>
                    <td className="px-5 py-3">
                      <span
                        className="px-2.5 py-1 rounded-full text-xs"
                        style={{
                          background: `rgba(248,113,113,0.1)`,
                          color: '#f87171',
                          fontWeight: 600,
                        }}
                      >
                        ABSENT
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-400 text-sm">{row.employee_id || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── LEAVE CALENDAR ── */}
      <div
          className="rounded-xl overflow-hidden flex flex-col"
          style={{ background: "#111827", border: "1px solid rgba(192,132,252,0.2)", boxShadow: "0 0 20px rgba(192,132,252,0.05)" }}
        >
          <div className="px-5 py-4 flex items-center justify-between flex-shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-purple-400" />
              <div>
                <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>
                  Leave Calendar
                </h3>
                <p className="text-slate-500 text-xs mt-0.5">Upcoming approved employee leaves</p>
              </div>
            </div>
            <span className="bg-purple-500/10 text-purple-400 px-3 py-1 rounded-full text-xs font-semibold">
              {leaveCalendar.length} Scheduled
            </span>
          </div>
          <div className="overflow-x-auto overflow-y-auto max-h-[400px]">
            {leaveCalendar.length === 0 ? (
               <div className="text-center py-6 text-slate-500 text-sm">No upcoming leaves scheduled.</div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr style={{ background: "rgba(255,255,255,0.02)" }}>
                    {["Employee", "Dates", "Leave Type", "Status"].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-slate-500 text-xs" style={{ fontWeight: 600 }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {leaveCalendar.map((row, idx) => {
                    const activeAlert = row.is_currently_active;
                    return (
                      <tr
                        key={idx}
                        style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
                        className="hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="px-5 py-3">
                          <p className="text-white text-sm" style={{ fontWeight: 500 }}>{row.name}</p>
                          <p className="text-slate-500 text-xs">{row.department || 'Unassigned'}</p>
                        </td>
                        <td className="px-5 py-3 text-slate-400 text-sm">
                          {row.start_date === row.end_date ? (
                            <span>{new Date(row.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                          ) : (
                            <span>
                              {new Date(row.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(row.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          )}
                          <span className="ml-2 text-slate-500 text-xs text-opacity-70">({row.duration} days)</span>
                        </td>
                        <td className="px-5 py-3 text-slate-400 text-sm">{row.leave_type}</td>
                        <td className="px-5 py-3">
                          {activeAlert ? (
                             <span className="px-2.5 py-1 rounded-full text-xs" style={{ background: `rgba(192,132,252,0.15)`, color: '#c084fc', fontWeight: 600 }}>Currently off</span>
                          ) : (
                             <span className="px-2.5 py-1 rounded-full text-xs" style={{ background: `rgba(255,255,255,0.05)`, color: '#94a3b8', fontWeight: 600 }}>Upcoming</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}