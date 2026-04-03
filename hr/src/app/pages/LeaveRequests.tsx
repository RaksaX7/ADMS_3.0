import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Eye, CalendarDays, Search, Filter, Loader2, Clock } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { adminApi } from '../api/adminApi';

const CARD_BG = '#0a1628';
const BORDER  = '#0f2a45';
const TABS    = ['All', 'Pending', 'Approved', 'Rejected'] as const;
const TYPES   = ['All Types', 'Annual', 'Sick', 'Personal', 'Maternity'];

export function LeaveRequests() {
  const [requests, setRequests] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [tab, setTab]           = useState<typeof TABS[number]>('All');
  const [type, setType]         = useState('All Types');
  const [search, setSearch]     = useState('');

  const fetchRequests = async () => {
    setLoading(true);
    try {
      let params = '?';
      if (tab !== 'All') params += `status=${tab}&`;
      if (type !== 'All Types') params += `leave_type=${type.replace(' Leave', '')}&`;
      if (search) params += `search=${search}&`;
      
      const [data, statsData] = await Promise.all([
        adminApi.leaveManagement.list(params),
        adminApi.leaveManagement.reportStats()
      ]);
      setRequests(Array.isArray(data) ? data : data.results || []);
      setStats({
        total: statsData.total_requests || 0,
        pending: statsData.pending_requests || 0,
        approved: statsData.approved_requests || 0,
        rejected: statsData.rejected_requests || 0,
      });
    } catch (err) {
      console.error('Failed to fetch leave requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [tab, type, search]);

  const handleExport = async () => {
    try {
      let params = '?';
      if (tab !== 'All') params += `status=${tab}&`;
      if (type !== 'All Types') params += `leave_type=${type.replace(' Leave', '')}&`;
      if (search) params += `search=${search}&`;
      
      const blob = await adminApi.leaveManagement.export(params);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'leave_requests.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch { alert('Export failed. Please try again.'); }
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-white text-2xl font-bold tracking-tight">Leave Request Reports</h2>
          <p className="text-[14px] mt-1" style={{ color: '#4a7aa0' }}>
            View and monitor all leave requests (approval handled by Manager)
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 mr-2">
            {[
              { label: 'Total',     val: stats.total,    color: '#38bdf8', bg: 'rgba(56,189,248,0.1)',   border: 'rgba(56,189,248,0.25)' },
              { label: 'Pending',   val: stats.pending,  color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',   border: 'rgba(245,158,11,0.25)' },
              { label: 'Approved',  val: stats.approved, color: '#10b981', bg: 'rgba(16,185,129,0.1)',   border: 'rgba(16,185,129,0.25)' },
              { label: 'Rejected',  val: stats.rejected, color: '#ef4444', bg: 'rgba(239,68,68,0.1)',    border: 'rgba(239,68,68,0.25)' },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm" style={{ background: s.bg, border: `1px solid ${s.border}` }}>
                <span className="font-bold" style={{ color: s.color }}>{s.val}</span>
                <span style={{ color: s.color }}>{s.label}</span>
              </div>
            ))}
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-[13px] font-bold transition-all hover:brightness-110"
            style={{ background: 'rgba(13,196,196,0.1)', border: '1px solid rgba(13,196,196,0.3)', color: '#0dc4c4' }}
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Tabs + Search + Type Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg" style={{ background: '#071424', border: `1px solid ${BORDER}` }}>
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="px-4 py-1.5 text-sm rounded-md font-medium transition-all"
              style={tab === t
                ? { background: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: '1px solid rgba(6,182,212,0.3)' }
                : { background: 'transparent', color: '#4a7aa0', border: '1px solid transparent' }
              }
            >
              {t} 
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: '#3a6080' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search employee..."
              className="pl-9 pr-4 py-2 text-sm rounded-lg focus:outline-none"
              style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: '#cbd5e1', width: 200, height: 34 }}
            />
          </div>
          <div className="flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 shrink-0" style={{ color: '#3a6080' }} />
            {TYPES.map(tp => (
              <button
                key={tp}
                onClick={() => setType(tp)}
                className="px-2.5 py-1.5 text-xs rounded-lg font-medium transition-all"
                style={type === tp
                  ? { background: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: '1px solid rgba(6,182,212,0.3)' }
                  : { background: CARD_BG, color: '#4a7aa0', border: `1px solid ${BORDER}` }
                }
              >
                {tp}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Request Cards - View Only */}
      <div className="relative min-h-[200px]">
        {loading && (
          <div className="absolute inset-0 bg-[#050c1e]/40 backdrop-blur-sm flex items-center justify-center z-10 rounded-xl">
            <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
          </div>
        )}
        
        {requests.length === 0 && !loading ? (
          <div className="text-center py-20" style={{ color: '#3a6080' }}>
            No leave requests match your filters.
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map(req => (
              <div
                key={req.id}
                className="rounded-xl p-5 transition-all"
                style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 text-cyan-400"
                      style={{ background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.2)' }}
                    >
                      {req.employee_name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="text-white font-semibold text-[15px]">{req.employee_name}</p>
                      <p className="text-xs mt-0.5" style={{ color: '#4a7aa0' }}>{req.department || '-'}</p>
                    </div>
                  </div>
                  <StatusBadge status={req.status} showDot />
                </div>

                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold mb-1.5" style={{ color: '#2a5070' }}>Leave Type</p>
                    <p className="text-sm text-cyan-400 font-medium">{req.leave_type}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold mb-1.5" style={{ color: '#2a5070' }}>Duration</p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <CalendarDays className="w-3.5 h-3.5 shrink-0" style={{ color: '#4a7aa0' }} />
                      <span className="text-sm text-slate-300">{req.start_date} → {req.end_date}</span>
                      <span className="px-1.5 py-0.5 rounded text-xs font-medium" style={{ background: 'rgba(6,182,212,0.1)', color: '#22d3ee' }}>
                        {req.duration}d
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold mb-1.5" style={{ color: '#2a5070' }}>Reason</p>
                    <p className="text-sm text-slate-400 leading-relaxed">{req.reason || 'No reason provided'}</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 flex items-center gap-2.5" style={{ borderTop: `1px solid ${BORDER}` }}>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm" style={{ background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.15)' }}>
                    <Eye className="w-4 h-4 text-cyan-400" />
                    <span className="text-cyan-400">View Only</span>
                  </div>
                  <span className="text-xs ml-2" style={{ color: '#4a7aa0' }}>
                    Leave approvals are handled by Manager
                  </span>
                  <div className="ml-auto flex items-center gap-1.5">
                    {req.status === 'Pending' && (
                      <>
                        <Clock className="w-3.5 h-3.5" style={{ color: '#f59e0b' }} />
                        <span className="text-xs" style={{ color: '#f59e0b' }}>Awaiting Manager approval</span>
                      </>
                    )}
                    {req.status === 'Approved' && (
                      <>
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-xs text-emerald-400">Approved by Manager</span>
                      </>
                    )}
                    {req.status === 'Rejected' && (
                      <>
                        <XCircle className="w-3.5 h-3.5 text-red-400" />
                        <span className="text-xs text-red-400">Rejected by Manager</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
