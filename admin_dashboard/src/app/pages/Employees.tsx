import { useState, useEffect } from 'react';
import { Search, Plus, Filter, Edit, Eye, ChevronLeft, ChevronRight, X, Loader2 } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { employeesApi } from '../api/apiClient';

const CARD_BG = '#0a1628';
const BORDER  = '#0f2a45';
const DEPTS   = ['All', 'Engineering', 'Marketing', 'HR', 'Finance', 'Operations', 'Sales'];
const PAGE_SIZE = 8;

export function Employees() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]     = useState('');
  const [dept, setDept]         = useState('All');
  const [page, setPage]         = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    async function fetchEmployees() {
      setLoading(true);
      try {
        let params = `?page=${page}&page_size=${PAGE_SIZE}`;
        if (search) params += `&search=${search}`;
        if (dept !== 'All') params += `&department=${dept}`;
        
        const data = await employeesApi.list(params);
        setEmployees(Array.isArray(data) ? data : data.results || []);
        setTotalCount(Array.isArray(data) ? data.length : data.count || 0);
      } catch (err) {
        console.error('Failed to fetch employees:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchEmployees();
  }, [page, search, dept]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-xl font-semibold">Employee Directory</h2>
          <p className="text-sm mt-0.5" style={{ color: '#4a7aa0' }}>
            {totalCount} employees found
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
      <div className="rounded-xl overflow-hidden relative" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        {loading && (
          <div className="absolute inset-0 bg-[#0a1628]/50 flex items-center justify-center z-10 backdrop-blur-sm">
            <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
          </div>
        )}
        <table className="w-full">
          <thead>
            <tr style={{ background: '#071424' }}>
              {['Employee', 'Department', 'Role', 'Status', 'Leave Balance', 'Joined', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#3a6080' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees.map((emp, i) => (
              <tr
                key={emp.id}
                className="hover:bg-white/[0.02] transition-colors"
                style={{ borderBottom: i < employees.length - 1 ? `1px solid ${BORDER}` : 'none' }}
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 text-cyan-400"
                      style={{ background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.2)' }}
                    >
                      {emp.avatar_initials}
                    </div>
                    <div>
                      <p className="text-slate-200 text-sm font-medium">{emp.full_name}</p>
                      <p className="text-xs" style={{ color: '#3a6080' }}>{emp.user?.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-sm" style={{ color: '#4a7aa0' }}>{emp.department}</td>
                <td className="px-5 py-3.5 text-sm text-slate-300">{emp.role}</td>
                <td className="px-5 py-3.5"><StatusBadge status={emp.is_active ? 'Active' : 'Inactive'} showDot /></td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 max-w-20 h-1.5 rounded-full overflow-hidden" style={{ background: '#0f2a45' }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, (emp.leave_balance / 20) * 100)}%`,
                          background: emp.leave_balance > 10 ? '#22d3ee' : emp.leave_balance > 5 ? '#f59e0b' : '#ef4444',
                        }}
                      />
                    </div>
                    <span className="text-sm text-slate-300">{emp.leave_balance}d</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-sm" style={{ color: '#4a7aa0' }}>{emp.join_date}</td>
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
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, totalCount)} of {totalCount} employees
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
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = i + 1; // Simplistic pagination rendering
              return (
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
              );
            })}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || totalPages === 0}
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
