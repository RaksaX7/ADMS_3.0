import {
  Users, UserCheck, Clock, UserX, FileText,
  Bell, CalendarClock, TrendingUp,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  BarChart, Bar,
} from 'recharts';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import {
  monthlyAttendance, leaveDistribution, lateByDept,
  leaveRequests, notifications,
} from '../data/mockData';

const CARD_BG = '#0a1628';
const BORDER  = '#0f2a45';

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

export function Dashboard() {
  const stats = [
    { title: 'Total Employees', value: 247,  icon: Users,    accent: 'cyan'    as const, sub: '20 departments', trend: '+3 this month', trendUp: true },
    { title: 'Present Today',   value: 198,  icon: UserCheck,accent: 'emerald' as const, sub: '80.2% attendance' },
    { title: 'On Leave Today',  value: 12,   icon: CalendarClock, accent: 'purple' as const, sub: '4.9% of workforce' },
    { title: 'Late Employees',  value: 15,   icon: Clock,    accent: 'amber'   as const, sub: 'Arrived after 9:15' },
    { title: 'Pending Requests',value: 4,    icon: FileText, accent: 'red'     as const, sub: 'Awaiting approval' },
  ];

  const recentLeave = leaveRequests.slice(0, 5);
  const notifUnread = notifications.filter(n => n.unread).length;

  return (
    <div className="space-y-6">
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
          <span className="text-emerald-400 text-sm font-medium">80.2% Attendance Rate</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-5 gap-4">
        {stats.map(s => (
          <StatCard key={s.title} {...s} />
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-12 gap-4">
        {/* Area Chart – Monthly Trend */}
        <div className="col-span-8">
          <ChartCard title="Monthly Attendance Trend" subtitle="Past 12 months — % of total workforce">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={monthlyAttendance} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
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
                <YAxis tick={{ fill: '#3a6080', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" domain={[60, 100]} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="present" name="Present" stroke="#22d3ee" strokeWidth={2} fill="url(#gPresent)" dot={false} />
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
          </ChartCard>
        </div>

        {/* Pie Chart – Leave Distribution */}
        <div className="col-span-4">
          <ChartCard title="Leave Type Distribution" subtitle="All requests this year">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={leaveDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {leaveDistribution.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-1">
              {leaveDistribution.map(d => (
                <div key={d.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
                    <span className="text-xs" style={{ color: '#94a3b8' }}>{d.name}</span>
                  </div>
                  <span className="text-xs font-medium text-white">{d.value}</span>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-12 gap-4">
        {/* Bar Chart – Late by Department */}
        <div className="col-span-6">
          <ChartCard title="Late Incidents by Department" subtitle="Current month breakdown">
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={lateByDept} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid stroke="#0f2a45" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#3a6080', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="dept" type="category" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={75} />
                <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(6,182,212,0.05)' }} />
                <Bar dataKey="late" name="Late" radius={[0, 4, 4, 0]}>
                  {lateByDept.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? '#ef4444' : i === 1 ? '#f59e0b' : '#22d3ee'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Notifications Feed */}
        <div className="col-span-6">
          <ChartCard
            title="Recent Notifications"
            subtitle={`${notifUnread} unread notifications`}
          >
            <div className="space-y-2">
              {notifications.map(n => (
                <div
                  key={n.id}
                  className="flex items-start gap-3 p-3 rounded-lg"
                  style={{ background: n.unread ? 'rgba(6,182,212,0.05)' : 'rgba(15,42,69,0.3)', border: `1px solid ${n.unread ? 'rgba(6,182,212,0.15)' : 'transparent'}` }}
                >
                  <div className="flex items-center gap-2 shrink-0 mt-0.5">
                    {n.unread && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />}
                    <Bell className="w-4 h-4" style={{ color: n.type === 'leave' ? '#22d3ee' : n.type === 'attendance' ? '#f59e0b' : '#10b981' }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-slate-300 text-xs leading-relaxed">{n.message}</p>
                    <p className="text-xs mt-1" style={{ color: '#3a6080' }}>{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Recent Leave Requests Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <div>
            <h3 className="text-white text-sm font-semibold">Recent Leave Requests</h3>
            <p className="text-xs mt-0.5" style={{ color: '#4a7aa0' }}>Latest submissions awaiting review</p>
          </div>
          <a href="/leave-requests" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors font-medium">
            View all →
          </a>
        </div>
        <table className="w-full">
          <thead>
            <tr style={{ background: '#071424' }}>
              {['Employee', 'Department', 'Type', 'Date Range', 'Days', 'Status'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#3a6080' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recentLeave.map((req, i) => (
              <tr
                key={req.id}
                style={{ borderBottom: i < recentLeave.length - 1 ? `1px solid ${BORDER}` : 'none' }}
                className="hover:bg-white/[0.02] transition-colors"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 text-cyan-400"
                      style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.25)' }}>
                      {req.avatar}
                    </div>
                    <span className="text-slate-200 text-sm">{req.employee}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-sm" style={{ color: '#4a7aa0' }}>{req.dept}</td>
                <td className="px-5 py-3.5 text-sm text-slate-300">{req.type}</td>
                <td className="px-5 py-3.5 text-sm" style={{ color: '#4a7aa0' }}>{req.from} → {req.to}</td>
                <td className="px-5 py-3.5 text-sm text-slate-300">{req.days}d</td>
                <td className="px-5 py-3.5"><StatusBadge status={req.status} showDot /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
