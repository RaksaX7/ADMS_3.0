import { useState } from 'react';
import { Search, Filter, ShieldCheck, User, Clock, FileText, Calendar, Download, Settings, CheckCircle, XCircle } from 'lucide-react';
import { auditLogs } from '../data/mockData';

const CARD_BG = '#0a1628';
const BORDER  = '#0f2a45';

const TYPES = ['All', 'Leave', 'Attendance', 'Employee', 'Shift', 'Report', 'Holiday', 'System'];

const typeConfig: Record<string, { color: string; bg: string; border: string; Icon: any }> = {
  Leave:      { color: '#22d3ee', bg: 'rgba(6,182,212,0.1)',    border: 'rgba(6,182,212,0.2)',    Icon: FileText },
  Attendance: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',   border: 'rgba(245,158,11,0.2)',   Icon: Clock },
  Employee:   { color: '#10b981', bg: 'rgba(16,185,129,0.1)',   border: 'rgba(16,185,129,0.2)',   Icon: User },
  Shift:      { color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)',   border: 'rgba(139,92,246,0.2)',   Icon: Calendar },
  Report:     { color: '#06b6d4', bg: 'rgba(6,182,212,0.1)',    border: 'rgba(6,182,212,0.2)',    Icon: Download },
  Holiday:    { color: '#f472b6', bg: 'rgba(244,114,182,0.1)',  border: 'rgba(244,114,182,0.2)',  Icon: Calendar },
  System:     { color: '#64748b', bg: 'rgba(100,116,139,0.1)',  border: 'rgba(100,116,139,0.2)',  Icon: Settings },
};

export function AuditLogs() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const filtered = auditLogs.filter(log =>
    (typeFilter === 'All' || log.type === typeFilter) &&
    (log.action.toLowerCase().includes(search.toLowerCase()) ||
     log.user.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-xl font-semibold">Audit Logs</h2>
          <p className="text-sm mt-0.5" style={{ color: '#4a7aa0' }}>
            Complete history of all administrative actions
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span className="text-cyan-400 text-sm font-medium">{auditLogs.length} total events logged</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: '#3a6080' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search logs…"
            className="pl-9 pr-4 py-2 text-sm rounded-lg focus:outline-none"
            style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: '#cbd5e1', width: 260 }}
          />
        </div>

        <div className="flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 shrink-0" style={{ color: '#3a6080' }} />
          {TYPES.map(t => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
              style={typeFilter === t
                ? { background: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: '1px solid rgba(6,182,212,0.3)' }
                : { background: CARD_BG, color: '#4a7aa0', border: `1px solid ${BORDER}` }
              }
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-7 gap-3">
        {Object.entries(typeConfig).map(([type, cfg]) => {
          const count = auditLogs.filter(l => l.type === type).length;
          const Icon = cfg.Icon;
          return (
            <button
              key={type}
              onClick={() => setTypeFilter(typeFilter === type ? 'All' : type)}
              className="rounded-xl p-3 text-left transition-all"
              style={{
                background: typeFilter === type ? cfg.bg : CARD_BG,
                border: `1px solid ${typeFilter === type ? cfg.border : BORDER}`,
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon className="w-3.5 h-3.5" style={{ color: cfg.color }} />
                <span className="text-lg font-bold text-white">{count}</span>
              </div>
              <p className="text-xs" style={{ color: cfg.color }}>{type}</p>
            </button>
          );
        })}
      </div>

      {/* Log Timeline */}
      <div className="rounded-xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        <div className="px-5 py-3" style={{ borderBottom: `1px solid ${BORDER}`, background: '#071424' }}>
          <div className="grid grid-cols-12 text-xs font-semibold uppercase tracking-wider" style={{ color: '#3a6080' }}>
            <div className="col-span-1">Type</div>
            <div className="col-span-6">Action</div>
            <div className="col-span-2">Performed By</div>
            <div className="col-span-3">Timestamp</div>
          </div>
        </div>

        <div>
          {filtered.length === 0 ? (
            <div className="text-center py-16" style={{ color: '#3a6080' }}>
              No logs match your filters.
            </div>
          ) : filtered.map((log, i) => {
            const cfg = typeConfig[log.type] ?? typeConfig['System'];
            const Icon = cfg.Icon;
            const isApprove = log.action.includes('Approved');
            const isReject  = log.action.includes('Rejected');
            return (
              <div
                key={log.id}
                className="grid grid-cols-12 items-center px-5 py-3.5 hover:bg-white/[0.02] transition-colors"
                style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${BORDER}` : 'none' }}
              >
                {/* Type badge */}
                <div className="col-span-1">
                  <div
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg"
                    style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}
                  >
                    <Icon className="w-3 h-3" style={{ color: cfg.color }} />
                    <span className="text-xs font-medium" style={{ color: cfg.color }}>{log.type}</span>
                  </div>
                </div>

                {/* Action */}
                <div className="col-span-6 pr-4">
                  <div className="flex items-start gap-2">
                    {isApprove && <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />}
                    {isReject  && <XCircle    className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />}
                    <p className="text-sm text-slate-300 leading-snug">{log.action}</p>
                  </div>
                </div>

                {/* User */}
                <div className="col-span-2 flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                    style={{
                      background: log.user === 'System' ? 'rgba(100,116,139,0.2)' : 'rgba(6,182,212,0.15)',
                      color: log.user === 'System' ? '#64748b' : '#22d3ee',
                    }}
                  >
                    {log.user === 'System' ? '⚙' : log.user.split(' ').map(w => w[0]).join('').slice(0, 2)}
                  </div>
                  <span className="text-sm text-slate-400">{log.user}</span>
                </div>

                {/* Time */}
                <div className="col-span-3">
                  <p className="text-sm" style={{ color: '#4a7aa0' }}>{log.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
