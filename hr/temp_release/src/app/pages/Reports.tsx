import { Download, FileText, FileSpreadsheet, TrendingUp, Users, Clock, CalendarDays } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, Legend,
} from 'recharts';
import { monthlyAttendance } from '../data/mockData';

const CARD_BG = '#0a1628';
const BORDER  = '#0f2a45';

const monthlySummary = monthlyAttendance.map((m, i) => ({
  ...m,
  avgHours: (7.8 + Math.random() * 1.5).toFixed(1),
  leaveDays: Math.floor(Math.random() * 20 + 10),
  lateIncidents: m.late * 2 + Math.floor(Math.random() * 5),
}));

const deptPerformance = [
  { dept: 'Engineering', attendance: 92, onTime: 88, avgHours: 9.1, rating: 'Excellent' },
  { dept: 'HR',          attendance: 95, onTime: 93, avgHours: 8.8, rating: 'Excellent' },
  { dept: 'Finance',     attendance: 90, onTime: 86, avgHours: 8.6, rating: 'Good' },
  { dept: 'Marketing',   attendance: 87, onTime: 80, avgHours: 8.4, rating: 'Good' },
  { dept: 'Operations',  attendance: 84, onTime: 76, avgHours: 8.2, rating: 'Average' },
  { dept: 'Sales',       attendance: 79, onTime: 70, avgHours: 8.0, rating: 'Below Avg' },
];

const ratingColor: Record<string, string> = {
  'Excellent': '#10b981', 'Good': '#22d3ee', 'Average': '#f59e0b', 'Below Avg': '#ef4444',
};

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg p-3 shadow-2xl text-xs" style={{ background: '#071424', border: `1px solid ${BORDER}` }}>
      <p className="text-slate-300 font-medium mb-1.5">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-400">{p.name}:</span>
          <span className="font-semibold text-white">{p.value}%</span>
        </p>
      ))}
    </div>
  );
};

export function Reports() {
  const summaryStats = [
    { label: 'Total Working Days', value: '230', sub: 'YTD 2025–26', icon: CalendarDays, color: '#22d3ee' },
    { label: 'Avg Attendance Rate', value: '83.5%', sub: 'All departments', icon: Users, color: '#10b981' },
    { label: 'Avg Leave Days Taken', value: '8.2', sub: 'Per employee / month', icon: TrendingUp, color: '#f59e0b' },
    { label: 'Late Incidents (Total)', value: '312', sub: 'All departments YTD', icon: Clock, color: '#ef4444' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-xl font-semibold">Reports &amp; Analytics</h2>
          <p className="text-sm mt-0.5" style={{ color: '#4a7aa0' }}>
            Attendance, leave, and performance reports — FY 2025–26
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all"
            style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.25)' }}
          >
            <FileText className="w-4 h-4" />
            Export PDF
          </button>
          <button
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all"
            style={{ background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.25)' }}
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel
          </button>
          <button
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white hover:opacity-90 transition-all"
            style={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)' }}
          >
            <Download className="w-4 h-4" />
            Download Report
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-4">
        {summaryStats.map(s => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="rounded-xl p-5"
              style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: s.color }}>
                    {s.label}
                  </p>
                  <p className="text-3xl font-bold text-white">{s.value}</p>
                  <p className="text-xs mt-1.5" style={{ color: '#4a7aa0' }}>{s.sub}</p>
                </div>
                <Icon className="w-10 h-10 shrink-0" style={{ color: `${s.color}40` }} strokeWidth={1} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-12 gap-4">
        {/* Monthly Attendance Line Chart */}
        <div className="col-span-8 rounded-xl p-5" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
          <h3 className="text-white text-sm font-semibold mb-1">Monthly Attendance Overview</h3>
          <p className="text-xs mb-4" style={{ color: '#4a7aa0' }}>12-month trend — Present vs. Late vs. Absent (%)</p>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyAttendance} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="#0f2a45" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#3a6080', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#3a6080', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip content={<ChartTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#4a7aa0' }} />
              <Line type="monotone" dataKey="present" name="Present" stroke="#22d3ee" strokeWidth={2.5} dot={{ r: 3, fill: '#22d3ee' }} />
              <Line type="monotone" dataKey="late"    name="Late"    stroke="#f59e0b" strokeWidth={1.5} dot={{ r: 2, fill: '#f59e0b' }} strokeDasharray="4 2" />
              <Line type="monotone" dataKey="absent"  name="Absent"  stroke="#ef4444" strokeWidth={1.5} dot={{ r: 2, fill: '#ef4444' }} strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Quick Exports */}
        <div className="col-span-4 rounded-xl p-5" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
          <h3 className="text-white text-sm font-semibold mb-1">Quick Exports</h3>
          <p className="text-xs mb-4" style={{ color: '#4a7aa0' }}>Pre-configured report downloads</p>
          <div className="space-y-2.5">
            {[
              { label: 'Monthly Attendance Report', period: 'February 2026', color: '#22d3ee' },
              { label: 'Leave Summary Report', period: 'Q1 FY2026', color: '#10b981' },
              { label: 'Late Incident Report', period: 'February 2026', color: '#f59e0b' },
              { label: 'Department Performance', period: 'FY2025-26 YTD', color: '#8b5cf6' },
              { label: 'Employee Leave Balance', period: 'As of Feb 28, 2026', color: '#ef4444' },
            ].map(r => (
              <button
                key={r.label}
                className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-all hover:border-opacity-80"
                style={{ background: '#071424', border: `1px solid ${BORDER}` }}
              >
                <div>
                  <p className="text-slate-200 text-xs font-medium">{r.label}</p>
                  <p className="text-xs mt-0.5" style={{ color: r.color }}>{r.period}</p>
                </div>
                <Download className="w-4 h-4 shrink-0" style={{ color: r.color }} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Department Performance */}
      <div className="rounded-xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <div>
            <h3 className="text-white text-sm font-semibold">Department Performance Overview</h3>
            <p className="text-xs mt-0.5" style={{ color: '#4a7aa0' }}>Attendance, on-time rate, and average working hours by department</p>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-0">
          <div className="col-span-7 overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ background: '#071424' }}>
                  {['Department', 'Attendance %', 'On-Time %', 'Avg Hours/Day', 'Rating'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#3a6080' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {deptPerformance.map((d, i) => (
                  <tr
                    key={d.dept}
                    className="hover:bg-white/[0.02] transition-colors"
                    style={{ borderBottom: i < deptPerformance.length - 1 ? `1px solid ${BORDER}` : 'none' }}
                  >
                    <td className="px-5 py-3.5 text-sm font-medium text-slate-200">{d.dept}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 max-w-20 h-1.5 rounded-full overflow-hidden" style={{ background: '#0f2a45' }}>
                          <div className="h-full rounded-full bg-cyan-400" style={{ width: `${d.attendance}%` }} />
                        </div>
                        <span className="text-sm text-slate-300">{d.attendance}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 max-w-20 h-1.5 rounded-full overflow-hidden" style={{ background: '#0f2a45' }}>
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${d.onTime}%`, background: d.onTime >= 85 ? '#10b981' : d.onTime >= 75 ? '#f59e0b' : '#ef4444' }}
                          />
                        </div>
                        <span className="text-sm text-slate-300">{d.onTime}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm font-medium text-cyan-400">{d.avgHours}h</td>
                    <td className="px-5 py-3.5">
                      <span
                        className="px-2.5 py-0.5 rounded-full text-xs font-medium"
                        style={{
                          background: `${ratingColor[d.rating]}15`,
                          color: ratingColor[d.rating],
                          border: `1px solid ${ratingColor[d.rating]}30`,
                        }}
                      >
                        {d.rating}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="col-span-5" style={{ borderLeft: `1px solid ${BORDER}` }}>
            <div className="p-4">
              <p className="text-xs font-semibold text-slate-400 mb-3">Attendance Rate by Department</p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={deptPerformance} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="#0f2a45" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="dept" tick={{ fill: '#3a6080', fontSize: 9 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#3a6080', fontSize: 10 }} axisLine={false} tickLine={false} unit="%" domain={[60, 100]} />
                  <Tooltip cursor={{ fill: 'rgba(6,182,212,0.05)' }} />
                  <Bar dataKey="attendance" radius={[4, 4, 0, 0]}>
                    {deptPerformance.map((d, i) => (
                      <Cell key={i} fill={ratingColor[d.rating]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
