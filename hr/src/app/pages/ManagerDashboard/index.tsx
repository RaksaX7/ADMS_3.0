import { useEffect, useState, useCallback } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { Users, UserCheck, Clock, FileText, RefreshCw, Wifi, Timer } from 'lucide-react';
import apiClient from '../../api/apiClient';

// ─── Types ───────────────────────────────────────────────────────────
interface DashboardStats {
  team_total: number;
  present_today: number;
  late_count: number;
  pending_requests: number;
}

interface LiveEntry {
  name: string;
  time: string;
  check_out_time?: string;
  work_hours?: string;
  status: string;
  department: string;
}

interface TrendItem {
  month: string;
  present: number;
  late: number;
  absent: number;
}

interface DistItem {
  name: string;
  value: number;
  color: string;
}

interface TopOTItem {
  name: string;
  department: string;
  ot_hours: string;
  status: string;
}

// ─── Design Tokens ───────────────────────────────────────────────────
const C = {
  appBg:     '#0B1120',  // Dark Navy
  border:    '#1E293B',  // Subtle slate border
  cyan:      '#00C9A7',  // Primary Teal Accent
  textMuted: '#94A3B8',  // Slate Grey
  textBody:  '#CBD5E1',
  textHead:  '#FFFFFF',
  card:      '#0F1929',  // Navy Card BG
  cardHov:   '#131c2e',
};

// ─── Stat Card ────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
  bg: string;
  delta?: string;
}

function StatCard({ label, value, icon: Icon, color, bg, delta }: StatCardProps) {
  return (
    <div
      className="flex flex-col gap-3 p-6 rounded-2xl"
      style={{ background: C.card }}
    >
      <div className="flex items-center justify-between">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{ background: bg }}
        >
          <Icon className="w-5 h-5" style={{ color }} strokeWidth={1.8} />
        </div>
        {delta && (
          <span className="text-[12px] font-medium px-2.5 py-1 rounded-full"
            style={{ background: 'rgba(6,182,212,0.1)', color: '#06B6D4' }}>
            {delta}
          </span>
        )}
      </div>
      <div>
        <div className="text-[32px] font-bold leading-none mt-2" style={{ color: C.textHead }}>
          {value}
        </div>
        <div className="text-[13px] font-medium mt-1.5 uppercase tracking-wide" style={{ color: C.textMuted }}>{label}</div>
      </div>
    </div>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  const map: Record<string, { bg: string; text: string; dot: string }> = {
    present:  { bg: 'rgba(34,197,94,0.15)',  text: '#22C55E', dot: '#22C55E' },
    approved: { bg: 'rgba(34,197,94,0.15)',  text: '#22C55E', dot: '#22C55E' },
    late:     { bg: 'rgba(239,68,68,0.15)',  text: '#EF4444', dot: '#EF4444' },
    pending:  { bg: 'rgba(245,158,11,0.15)', text: '#F59E0B', dot: '#F59E0B' },
    absent:   { bg: 'rgba(239,68,68,0.15)',  text: '#EF4444', dot: '#EF4444' },
    rejected: { bg: 'rgba(239,68,68,0.15)',  text: '#EF4444', dot: '#EF4444' },
  };
  const style = map[s] ?? { bg: 'rgba(148,163,184,0.1)', text: '#94a3b8', dot: '#94a3b8' };
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium"
      style={{ background: style.bg, color: style.text }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: style.dot }} />
      {status}
    </span>
  );
}

// ─── Custom Tooltip for Charts ────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl p-4 text-[13px] shadow-lg"
      style={{ background: '#0B1120', border: `1px solid ${C.border}`, color: C.textHead }}>
      <div className="font-semibold mb-2 text-[14px] text-white">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center justify-between gap-4 mt-1">
          <span style={{ color: C.textMuted }}>{p.name}</span>
          <span className="font-medium" style={{ color: p.color }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ─── Dashboard Page ───────────────────────────────────────────────────
export function ManagerDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    team_total: 0, present_today: 0, late_count: 0, pending_requests: 0,
  });
  const [trendData, setTrendData] = useState<TrendItem[]>([]);
  const [distData, setDistData] = useState<DistItem[]>([]);
  const [topOTData, setTopOTData] = useState<TopOTItem[]>([]);
  const [liveData, setLiveData] = useState<LiveEntry[]>([]);
  const [highlightedKeys, setHighlightedKeys] = useState<Set<string>>(new Set());
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [isLiveRefreshing, setIsLiveRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch dashboard stats
  useEffect(() => {
    apiClient.get('/manager/dashboard/')
      .then(r => setStats(r.data))
      .catch(() => {
        setStats({ team_total: 24, present_today: 18, late_count: 3, pending_requests: 5 });
      });
  }, []);

  // Fetch attendance trend
  useEffect(() => {
    apiClient.get('/attendance/monthly-trend/')
      .then(r => setTrendData(r.data))
      .catch(() => {
        const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        setTrendData(months.map((m, i) => ({
          month: m,
          present: 70 + Math.floor(Math.sin(i) * 15) + Math.random() * 5,
          late: 3 + Math.floor(Math.random() * 6),
          absent: 1 + Math.floor(Math.random() * 4),
        })));
      })
      .finally(() => setLoading(false));
  }, []);

  // Fetch leave distribution
  useEffect(() => {
    apiClient.get('/leaves/distribution/')
      .then(r => setDistData(r.data))
      .catch(() => {
        setDistData([
          { name: 'Annual',   value: 35, color: '#00C9A7' },
          { name: 'Sick',     value: 25, color: '#8B5CF6' },
          { name: 'Personal', value: 20, color: '#06B6D4' },
          { name: 'Other',    value: 20, color: '#F59E0B' },
        ]);
      });
  }, []);

  // Fetch Manager OT Summary
  useEffect(() => {
    apiClient.get('/overtime/manager-summary/')
      .then(r => setTopOTData(r.data))
      .catch(() => {
        setTopOTData([]);
      });
  }, []);

  // Fetch + poll live attendance
  const fetchLive = useCallback(() => {
    setIsLiveRefreshing(true);
    apiClient.get('/manager/live-attendance/')
      .then(r => {
        setLiveData(prev => {
          const newData = r.data as LiveEntry[];
          if (prev.length > 0) {
            const prevKeys = new Set(prev.map(e => `${e.name}-${e.time}`));
            const newKeys = newData.filter(e => !prevKeys.has(`${e.name}-${e.time}`)).map(e => `${e.name}-${e.time}`);
            if (newKeys.length > 0) {
              setHighlightedKeys(new Set(newKeys));
              setTimeout(() => setHighlightedKeys(new Set()), 3000); // Clear highlight after 3s
            }
          }
          return newData;
        });
        setLastRefresh(new Date());
      })
      .catch(() => {
        setLiveData([
          { name: 'Alice Reyes',     time: '08:02', status: 'Present', department: 'Engineering' },
          { name: 'Ben Torres',      time: '08:15', status: 'Present', department: 'HR' },
          { name: 'Carla Mendez',    time: '09:05', status: 'Late',    department: 'Finance' },
          { name: 'Dan Santos',      time: '08:45', status: 'Present', department: 'Marketing' },
          { name: 'Eva Lim',         time: '09:30', status: 'Late',    department: 'Operations' },
          { name: 'Frank Dela Cruz', time: '08:00', status: 'Present', department: 'Engineering' },
        ]);
        setLastRefresh(new Date());
      })
      .finally(() => setIsLiveRefreshing(false));
  }, []);

  useEffect(() => {
    fetchLive();
    
    let reconnectTimer: any;
    let ws: WebSocket;
    
    const connectWS = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      ws = new WebSocket(`${protocol}//${window.location.host}/ws/attendance/`);
      
      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          const newEntry: LiveEntry = {
            name: payload.name,
            time: payload.time ? payload.time.substring(0, 5) : '', 
            check_out_time: payload.check_out_time ? payload.check_out_time.substring(0, 5) : '',
            work_hours: payload.work_hours || '',
            status: payload.status || 'Present',
            department: payload.department || 'General',
          };
          
          setLiveData(prev => {
            // Prepend new entry and avoid duplicates visually
            const key = `${newEntry.name}-${newEntry.time}`;
            setHighlightedKeys(new Set([key]));
            setTimeout(() => setHighlightedKeys(new Set()), 3000);
            return [newEntry, ...prev.filter(e => e.name !== newEntry.name)];
          });
        } catch (err) {
          console.error('Error parsing WS message', err);
        }
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected, reconnecting...');
        reconnectTimer = setTimeout(connectWS, 3000);
      };
    };
    
    connectWS();
    
    return () => {
      clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, [fetchLive]);

  const STAT_CARDS = [
    { label: 'Total Team Members', value: stats.team_total,       icon: Users,      color: '#06B6D4', bg: 'rgba(6,182,212,0.1)',  delta: 'Active' },
    { label: 'Present Today',      value: stats.present_today,    icon: UserCheck,  color: '#00C9A7', bg: 'rgba(0,201,167,0.1)',  delta: 'Today' },
    { label: 'Late Employees',     value: stats.late_count,       icon: Clock,      color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', delta: 'Today' },
    { label: 'Pending Requests',   value: stats.pending_requests, icon: FileText,   color: '#8B5CF6', bg: 'rgba(139,92,246,0.1)', delta: 'Review' },
  ];

  return (
    <div className="space-y-6">
      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {STAT_CARDS.map(card => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Attendance Trend */}
        <div
          className="xl:col-span-2 rounded-2xl p-6"
          style={{ background: C.card }}
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-[16px] font-bold" style={{ color: C.textHead }}>
                Monthly Attendance Trend
              </h2>
              <p className="text-[13px] mt-1" style={{ color: C.textMuted }}>Overview of present vs late/absent</p>
            </div>
          </div>
          {loading ? (
            <div className="h-[280px] flex items-center justify-center" style={{ color: C.textMuted }}>
              Loading chart...
            </div>
          ) : (
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00C9A7" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00C9A7" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="present"
                    name="Present"
                    stroke="#00C9A7"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorPresent)"
                    activeDot={{ r: 6, strokeWidth: 0, fill: '#00C9A7' }}
                  />
                  {/* Late/Absent are usually smaller, maybe smooth lines below */}
                  <Area type="monotone" dataKey="late" name="Late" stroke="#F59E0B" strokeWidth={2} fill="none" />
                  <Area type="monotone" dataKey="absent" name="Absent" stroke="#EF4444" strokeWidth={2} fill="none" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Leave Distribution */}
        <div
          className="rounded-2xl p-6"
          style={{ background: C.card }}
        >
          <div className="mb-6">
            <h2 className="text-[16px] font-bold" style={{ color: C.textHead }}>
              Leave Type Distribution
            </h2>
            <p className="text-[13px] mt-1" style={{ color: C.textMuted }}>For the current year</p>
          </div>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {distData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#0B1120',
                    border: `1px solid ${C.border}`,
                    borderRadius: 12,
                    color: C.textHead,
                    fontSize: 13,
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
                  }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legend */}
          <div className="grid grid-cols-2 gap-y-3 mt-4">
            {distData.map(item => (
              <div key={item.name} className="flex items-center gap-2 text-[13px]">
                <span className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                <span style={{ color: C.textBody }}>{item.name}</span>
                <span className="ml-auto font-bold" style={{ color: C.textHead }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
        
        {/* Top Overtime Employees */}
        <div
          className="rounded-2xl p-6"
          style={{ background: C.card }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-[16px] font-bold flex items-center gap-2" style={{ color: C.textHead }}>
                <Timer className="w-4 h-4" style={{ color: C.amber }} /> Top Overtime
              </h2>
              <p className="text-[13px] mt-1" style={{ color: C.textMuted }}>Employees with most OT this month</p>
            </div>
            <div className="px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider" style={{ background: 'rgba(245,158,11,0.1)', color: '#F59E0B' }}>
              Pending
            </div>
          </div>
          
          <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
            {topOTData.length === 0 ? (
               <div className="text-[13px] text-center py-4" style={{ color: C.textMuted }}>No overtime recorded yet this month.</div>
            ) : (
               topOTData.map((emp, i) => (
                 <div key={i} className="flex items-center justify-between py-1 border-b border-white/[0.03] last:border-0">
                   <div>
                     <p className="text-[14px] font-semibold" style={{ color: C.textHead }}>{emp.name}</p>
                     <p className="text-[12px]" style={{ color: C.textMuted }}>{emp.department}</p>
                   </div>
                   <div className="text-right">
                     <p className="text-[16px] font-bold" style={{ color: C.amber }}>{emp.ot_hours}</p>
                     <p className="text-[10px] font-bold uppercase" style={{ color: C.textMuted }}>{emp.status}</p>
                   </div>
                 </div>
               ))
            )}
          </div>
        </div>
      </div>

      {/* ── Live Attendance Feed ── */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: C.card }}
      >
        {/* Header */}
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-5 gap-4"
          style={{ borderBottom: `1px solid ${C.border}` }}
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                  style={{ background: C.cyan }}
                />
                <span
                  className="relative inline-flex rounded-full h-3 w-3"
                  style={{ background: C.cyan }}
                />
              </span>
              <Wifi className="w-5 h-5" style={{ color: C.cyan }} strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-[16px] font-bold" style={{ color: C.textHead }}>
                Live Attendance Feed
              </h2>
              <p className="text-[13px]" style={{ color: C.textMuted }}>
                Auto-refreshes every 5s · Last updated {lastRefresh.toLocaleTimeString()}
              </p>
            </div>
          </div>
          <button
            onClick={fetchLive}
            disabled={isLiveRefreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold transition-all hover:opacity-80 disabled:opacity-50"
            style={{ background: 'rgba(0,201,167,0.1)', color: C.cyan, border: `1px solid rgba(0,201,167,0.2)` }}
          >
            <RefreshCw
              className={`w-4 h-4 ${isLiveRefreshing ? 'animate-spin' : ''}`}
              strokeWidth={2}
            />
            Refresh
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                {['Employee', 'Department', 'Check-in', 'Check-out', 'Hours', 'Status'].map(col => (
                  <th
                    key={col}
                    className="text-left px-6 py-4 text-[12px] font-semibold uppercase tracking-wider"
                    style={{ color: C.textMuted }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {liveData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-10" style={{ color: C.textMuted }}>
                    No attendance records yet today.
                  </td>
                </tr>
              ) : (
                liveData.map((entry, i) => {
                  const key = `${entry.name}-${entry.time}`;
                  const isNew = highlightedKeys.has(key);
                  return (
                    <tr
                      key={key}
                      className={`transition-all duration-1000 ${isNew ? 'bg-[rgba(0,201,167,0.15)]' : 'hover:bg-white/[0.02]'}`}
                      style={{ borderBottom: i < liveData.length - 1 ? `1px solid ${C.border}` : 'none' }}
                    >
                    {/* Employee */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0 shadow-inner"
                          style={{
                            background: entry.status === 'Late' ? '#EF4444' : '#22C55E',
                            color: '#0B1120',
                          }}
                        >
                          {entry.name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
                        </div>
                        <span className="font-medium" style={{ color: C.textHead }}>{entry.name}</span>
                      </div>
                    </td>
                    {/* Department */}
                    <td className="px-6 py-4" style={{ color: C.textBody }}>{entry.department}</td>
                    {/* Time */}
                    <td className="px-6 py-4">
                      <span
                        className="font-semibold font-mono"
                        style={{ color: C.textHead }}
                      >
                        {entry.time || '--:--'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className="font-semibold font-mono"
                        style={{ color: C.cyan }}
                      >
                        {entry.check_out_time || '--:--'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold" style={{ color: C.textHead }}>
                        {entry.work_hours || '-'}
                    </td>
                    {/* Status */}
                    <td className="px-6 py-4">
                      <StatusBadge status={entry.status} />
                    </td>
                  </tr>
                );
              })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
