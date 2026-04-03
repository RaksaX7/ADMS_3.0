import { useState } from 'react';
import { Search, Plus, Filter, Edit, Eye, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { employees } from '../data/mockData';

const CARD_BG = '#0a1628';
const BORDER  = '#0f2a45';
const DEPTS   = ['All', 'Engineering', 'Marketing', 'HR', 'Finance', 'Operations', 'Sales'];
const PAGE_SIZE = 8;

export function Employees() {
  const [search, setSearch]     = useState('');
  const [dept, setDept]         = useState('All');
  const [page, setPage]         = useState(1);
  const [showModal, setShowModal] = useState(false);

  const filtered = employees.filter(e =>
    (dept === 'All' || e.dept === dept) &&
    (e.name.toLowerCase().includes(search.toLowerCase()) ||
     e.email.toLowerCase().includes(search.toLowerCase()) ||
     e.position.toLowerCase().includes(search.toLowerCase()))
  );
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-xl font-semibold">Employee Directory</h2>
          <p className="text-sm mt-0.5" style={{ color: '#4a7aa0' }}>
            {filtered.length} employees found
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)' }}
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#3a6080' }} />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, email, or position…"
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg focus:outline-none"
            style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: '#cbd5e1' }}
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4" style={{ color: '#3a6080' }} />
          {DEPTS.map(d => (
            <button
              key={d}
              onClick={() => { setDept(d); setPage(1); }}
              className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
              style={dept === d
                ? { background: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: '1px solid rgba(6,182,212,0.3)' }
                : { background: CARD_BG, color: '#4a7aa0', border: `1px solid ${BORDER}` }
              }
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: '#071424' }}>
              {['Employee', 'Department', 'Position', 'Status', 'Leave Balance', 'Joined', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#3a6080' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((emp, i) => (
              <tr
                key={emp.id}
                className="hover:bg-white/[0.02] transition-colors"
                style={{ borderBottom: i < paged.length - 1 ? `1px solid ${BORDER}` : 'none' }}
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 text-cyan-400"
                      style={{ background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.2)' }}
                    >
                      {emp.avatar}
                    </div>
                    <div>
                      <p className="text-slate-200 text-sm font-medium">{emp.name}</p>
                      <p className="text-xs" style={{ color: '#3a6080' }}>{emp.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-sm" style={{ color: '#4a7aa0' }}>{emp.dept}</td>
                <td className="px-5 py-3.5 text-sm text-slate-300">{emp.position}</td>
                <td className="px-5 py-3.5"><StatusBadge status={emp.status} showDot /></td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 max-w-20 h-1.5 rounded-full overflow-hidden" style={{ background: '#0f2a45' }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, (emp.leaveBalance / 20) * 100)}%`,
                          background: emp.leaveBalance > 10 ? '#22d3ee' : emp.leaveBalance > 5 ? '#f59e0b' : '#ef4444',
                        }}
                      />
                    </div>
                    <span className="text-sm text-slate-300">{emp.leaveBalance}d</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-sm" style={{ color: '#4a7aa0' }}>{emp.joinDate}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 transition-colors"
                      style={{ background: 'rgba(6,182,212,0.05)' }}
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 transition-colors"
                      style={{ background: 'rgba(16,185,129,0.05)' }}
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div
          className="flex items-center justify-between px-5 py-3"
          style={{ borderTop: `1px solid ${BORDER}` }}
        >
          <p className="text-xs" style={{ color: '#3a6080' }}>
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} employees
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg transition-colors disabled:opacity-30"
              style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: '#94a3b8' }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className="w-8 h-8 rounded-lg text-xs font-medium transition-all"
                style={
                  p === page
                    ? { background: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: '1px solid rgba(6,182,212,0.3)' }
                    : { background: CARD_BG, color: '#4a7aa0', border: `1px solid ${BORDER}` }
                }
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded-lg transition-colors disabled:opacity-30"
              style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: '#94a3b8' }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add Employee Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(5,12,30,0.85)' }}>
          <div className="w-full max-w-lg rounded-2xl shadow-2xl" style={{ background: '#0a1628', border: `1px solid ${BORDER}` }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: `1px solid ${BORDER}` }}>
              <h3 className="text-white font-semibold">Add New Employee</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {[
                { label: 'Full Name', placeholder: 'e.g. John Smith' },
                { label: 'Email Address', placeholder: 'john.smith@company.com' },
                { label: 'Position', placeholder: 'e.g. Software Engineer' },
              ].map(f => (
                <div key={f.label}>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">{f.label}</label>
                  <input
                    className="w-full px-3 py-2.5 text-sm rounded-lg focus:outline-none text-slate-200"
                    placeholder={f.placeholder}
                    style={{ background: '#071424', border: `1px solid ${BORDER}` }}
                  />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Department', opts: ['Engineering','Marketing','HR','Finance','Operations','Sales'] },
                  { label: 'Status', opts: ['Active','Inactive'] },
                ].map(f => (
                  <div key={f.label}>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">{f.label}</label>
                    <select
                      className="w-full px-3 py-2.5 text-sm rounded-lg focus:outline-none text-slate-200"
                      style={{ background: '#071424', border: `1px solid ${BORDER}` }}
                    >
                      {f.opts.map(o => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4" style={{ borderTop: `1px solid ${BORDER}` }}>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-lg text-sm text-slate-400 transition-colors"
                style={{ background: '#071424', border: `1px solid ${BORDER}` }}
              >
                Cancel
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium text-white transition-all hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)' }}
              >
                Add Employee
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
