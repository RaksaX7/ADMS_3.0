import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, CalendarDays, Search, Filter, Loader2 } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { leavesApi } from '../api/apiClient';

const CARD_BG = '#0a1628';
const BORDER  = '#0f2a45';
const TABS    = ['All', 'Pending', 'Approved', 'Rejected'] as const;
const TYPES   = ['All Types', 'Annual', 'Sick', 'Personal', 'Maternity'];

export function LeaveRequests() {
  const [requests, setRequests] = useState<any[]>([]);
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
      
      const data = await leavesApi.list(params);
      setRequests(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.error('Failed to fetch leave requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [tab, type, search]);

  const countsDaily = {
    All:      requests.length,
    Pending:  requests.filter(r => r.status === 'Pending').length,
    Approved: requests.filter(r => r.status === 'Approved').length,
    Rejected: requests.filter(r => r.status === 'Rejected').length,
  };

  const handleApprove = async (id: number) => {
    try {
      await leavesApi.approve(id);
      fetchRequests();
    } catch (err) {
      console.error('Failed to approve leave:', err);
    }
  };

  const handleReject = async (id: number) => {
    try {
      await leavesApi.reject(id);
      fetchRequests();
    } catch (err) {
      console.error('Failed to reject leave:', err);
    }
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-white text-2xl font-bold tracking-tight">Leave Requests</h2>
          <p className="text-[14px] mt-1" style={{ color: '#4a7aa0' }}>
            Review and manage employee leave applications
          </p>
        </div>
        <div className="flex items-center gap-2">
          {[
            { label: 'Pending',  val: countsDaily.Pending,  color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.25)' },
            { label: 'Approved', val: countsDaily.Approved, color: '#10b981', bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.25)' },
            { label: 'Rejected', val: countsDaily.Rejected, color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.25)' },
          ].map(s => (
            <div key={s.label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm" style={{ background: s.bg, border: `1px solid ${s.border}` }}>
              <span className="font-bold" style={{ color: s.color }}>{s.val}</span>
              <span style={{ color: s.color }}>{s.label}</span>
            </div>
          ))}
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
              {t} {t !== 'All' && <span className="ml-0.5 text-xs opacity-70">({countsDaily[t as keyof typeof countsDaily]})</span>}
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

      {/* Request Cards */}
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

                {req.status === 'Pending' && (
                  <div className="mt-4 flex items-center gap-2.5" style={{ paddingTop: 16, borderTop: `1px solid ${BORDER}` }}>
                    <button
                      onClick={() => handleApprove(req.id)}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-90"
                      style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)' }}
                    >
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(req.id)}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-90"
                      style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.25)' }}
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                    <div className="flex items-center gap-1.5 ml-auto">
                      <Clock className="w-3.5 h-3.5" style={{ color: '#f59e0b' }} />
                      <span className="text-xs" style={{ color: '#f59e0b' }}>Awaiting your decision</span>
                    </div>
                  </div>
                )}
                {req.status !== 'Pending' && (
                  <div className="mt-4 pt-4 flex items-center" style={{ borderTop: `1px solid ${BORDER}` }}>
                    {req.status === 'Approved' ? (
                      <div className="flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-xs text-emerald-400">Approved — leave has been granted</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <XCircle className="w-3.5 h-3.5 text-red-400" />
                        <span className="text-xs text-red-400">Rejected — employee has been notified</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
