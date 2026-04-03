import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend,
} from "recharts";
import { TrendingUp, TrendingDown, Users, Clock } from "lucide-react";

const monthlyAttendance = [
  { month: "Apr", present: 82, absent: 10, late: 8 },
  { month: "May", present: 91, absent: 5, late: 4 },
  { month: "Jun", present: 79, absent: 12, late: 9 },
  { month: "Jul", present: 85, absent: 9, late: 6 },
  { month: "Aug", present: 88, absent: 7, late: 5 },
  { month: "Sep", present: 92, absent: 5, late: 3 },
  { month: "Oct", present: 87, absent: 8, late: 5 },
  { month: "Nov", present: 83, absent: 10, late: 7 },
  { month: "Dec", present: 90, absent: 6, late: 4 },
  { month: "Jan", present: 78, absent: 14, late: 8 },
  { month: "Feb", present: 80, absent: 12, late: 8 },
  { month: "Mar", present: 80, absent: 8, late: 6 },
];

const deptAttendance = [
  { dept: "Engineering", rate: 92 },
  { dept: "Marketing", rate: 85 },
  { dept: "HR", rate: 96 },
  { dept: "Finance", rate: 88 },
  { dept: "Design", rate: 91 },
  { dept: "Sales", rate: 79 },
];

const deptColors = ["#2dd4bf", "#4ade80", "#c084fc", "#fbbf24", "#60a5fa", "#f87171"];

const peakHours = [
  { hour: "7AM", count: 12 }, { hour: "8AM", count: 65 }, { hour: "9AM", count: 90 },
  { hour: "10AM", count: 30 }, { hour: "11AM", count: 10 }, { hour: "12PM", count: 5 },
  { hour: "1PM", count: 3 }, { hour: "2PM", count: 2 }, { hour: "3PM", count: 1 },
];

const kpis = [
  { label: "AVG ATTENDANCE RATE", value: "86.2%", change: "+2.4%", up: true, color: "#2dd4bf", icon: TrendingUp },
  { label: "AVG WORK HOURS / DAY", value: "7.8h", change: "+0.2h", up: true, color: "#4ade80", icon: Clock },
  { label: "TOTAL EMPLOYEES", value: "247", change: "+3", up: true, color: "#60a5fa", icon: Users },
  { label: "LATE ARRIVAL RATE", value: "6.1%", change: "-1.2%", up: false, color: "#fbbf24", icon: TrendingDown },
];

export function Analytics() {
  return (
    <div className="px-6 py-6 space-y-6">
      <div>
        <h2 className="text-white" style={{ fontSize: 22, fontWeight: 700 }}>Analytics & Reports</h2>
        <p className="text-slate-400 text-sm mt-1">Comprehensive workforce insights and performance metrics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="relative overflow-hidden rounded-xl p-4"
              style={{ background: "#111827", border: `1px solid ${k.color}30` }}>
              <Icon className="absolute -right-2 -bottom-2 opacity-10" style={{ width: 56, height: 56, color: k.color }} />
              <p className="text-xs tracking-widest mb-2" style={{ color: k.color, fontWeight: 700 }}>{k.label}</p>
              <p className="text-white mb-1" style={{ fontSize: 28, fontWeight: 800, lineHeight: 1 }}>{k.value}</p>
              <p className="text-xs" style={{ color: k.up ? "#4ade80" : "#f87171", fontWeight: 600 }}>
                {k.change} vs last month
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl p-5" style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>
          <h3 className="text-white mb-1" style={{ fontWeight: 700, fontSize: 15 }}>Monthly Attendance Breakdown</h3>
          <p className="text-slate-500 text-xs mb-4">Present vs Absent vs Late — Last 12 months</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyAttendance} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff" }} />
              <Bar key="bar-present" name="Present" dataKey="present" fill="#2dd4bf" radius={[3, 3, 0, 0]} isAnimationActive={false} />
              <Bar key="bar-absent"  name="Absent"  dataKey="absent"  fill="#f87171" radius={[3, 3, 0, 0]} isAnimationActive={false} />
              <Bar key="bar-late"    name="Late"    dataKey="late"    fill="#fbbf24" radius={[3, 3, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-2">
            {[["Present", "#2dd4bf"], ["Absent", "#f87171"], ["Late", "#fbbf24"]].map(([l, c]) => (
              <div key={l} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ background: c }} />
                <span className="text-slate-500 text-xs">{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dept attendance */}
        <div className="rounded-xl p-5" style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>
          <h3 className="text-white mb-1" style={{ fontWeight: 700, fontSize: 15 }}>Dept. Attendance Rate</h3>
          <p className="text-slate-500 text-xs mb-4">Current month average</p>
          <div className="space-y-3">
            {deptAttendance.map((d, i) => (
              <div key={d.dept}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-slate-300 text-xs" style={{ fontWeight: 500 }}>{d.dept}</span>
                  <span className="text-xs" style={{ color: deptColors[i], fontWeight: 700 }}>{d.rate}%</span>
                </div>
                <div className="h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                  <div className="h-1.5 rounded-full transition-all" style={{ width: `${d.rate}%`, background: deptColors[i] }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Check-in peak hours */}
      <div className="rounded-xl p-5" style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>
        <h3 className="text-white mb-1" style={{ fontWeight: 700, fontSize: 15 }}>Peak Check-In Hours</h3>
        <p className="text-slate-500 text-xs mb-4">Number of employees checking in per hour</p>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={peakHours} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="hour" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff" }} />
            <Bar key="bar-count" name="Check-ins" dataKey="count" radius={[4, 4, 0, 0]} isAnimationActive={false}>
              {peakHours.map((entry, i) => (
                <Cell key={`cell-peak-${entry.hour}`} fill={i === 2 ? "#2dd4bf" : "rgba(45,212,191,0.35)"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}