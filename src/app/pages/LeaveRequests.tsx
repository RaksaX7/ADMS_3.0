import { FileText, Clock, CheckCircle, XCircle, Filter, Search } from "lucide-react";

const requests = [
  { id: "LR-001", employee: "Alice Johnson", dept: "Engineering", type: "Annual Leave", from: "Mar 15", to: "Mar 19", days: 5, status: "Pending", statusColor: "#fbbf24" },
  { id: "LR-002", employee: "Bob Martinez", dept: "Marketing", type: "Sick Leave", from: "Mar 10", to: "Mar 11", days: 2, status: "Approved", statusColor: "#4ade80" },
  { id: "LR-003", employee: "Carol White", dept: "HR", type: "Maternity Leave", from: "Apr 01", to: "Jun 30", days: 91, status: "Approved", statusColor: "#4ade80" },
  { id: "LR-004", employee: "David Kim", dept: "Finance", type: "Unpaid Leave", from: "Mar 20", to: "Mar 22", days: 3, status: "Rejected", statusColor: "#f87171" },
  { id: "LR-005", employee: "Eva Nguyen", dept: "Design", type: "Annual Leave", from: "Mar 25", to: "Mar 27", days: 3, status: "Pending", statusColor: "#fbbf24" },
];

const summaryStats = [
  { label: "TOTAL REQUESTS", value: 24, color: "#60a5fa", icon: FileText },
  { label: "PENDING", value: 4, color: "#fbbf24", icon: Clock },
  { label: "APPROVED", value: 18, color: "#4ade80", icon: CheckCircle },
  { label: "REJECTED", value: 2, color: "#f87171", icon: XCircle },
];

export function LeaveRequests() {
  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-white" style={{ fontSize: 22, fontWeight: 700 }}>Leave Requests</h2>
          <p className="text-slate-400 text-sm mt-1">Manage and review employee leave applications</p>
        </div>
        <button
          className="px-4 py-2 rounded-lg text-sm transition-all"
          style={{ background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.3)", color: "#2dd4bf", fontWeight: 600 }}
        >
          + New Request
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryStats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="relative overflow-hidden rounded-xl p-4"
              style={{ background: "#111827", border: `1px solid ${s.color}30` }}>
              <Icon className="absolute -right-2 -bottom-2 opacity-10" style={{ width: 56, height: 56, color: s.color }} />
              <p className="text-xs tracking-widest mb-2" style={{ color: s.color, fontWeight: 700 }}>{s.label}</p>
              <p className="text-white" style={{ fontSize: 32, fontWeight: 800, lineHeight: 1 }}>{s.value}</p>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>All Leave Requests</h3>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" style={{ width: 14, height: 14 }} />
              <input placeholder="Search..." className="text-slate-300 placeholder-slate-500 pl-8 pr-3 py-1.5 rounded-lg text-sm" style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.08)", outline: "none" }} />
            </div>
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm" style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.08)", color: "#64748b" }}>
              <Filter style={{ width: 13, height: 13 }} /> Filter
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: "rgba(255,255,255,0.02)" }}>
                {["ID", "Employee", "Department", "Leave Type", "Duration", "Days", "Status", "Actions"].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-slate-500 text-xs" style={{ fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id} style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-3 text-slate-500 text-xs" style={{ fontWeight: 600 }}>{r.id}</td>
                  <td className="px-5 py-3 text-white text-sm" style={{ fontWeight: 500 }}>{r.employee}</td>
                  <td className="px-5 py-3 text-slate-400 text-sm">{r.dept}</td>
                  <td className="px-5 py-3 text-slate-300 text-sm">{r.type}</td>
                  <td className="px-5 py-3 text-slate-400 text-sm">{r.from} → {r.to}</td>
                  <td className="px-5 py-3 text-slate-300 text-sm">{r.days}d</td>
                  <td className="px-5 py-3">
                    <span className="px-2.5 py-1 rounded-full text-xs" style={{ background: `${r.statusColor}18`, color: r.statusColor, fontWeight: 600 }}>{r.status}</span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button className="text-xs px-2 py-1 rounded" style={{ background: "rgba(74,222,128,0.1)", color: "#4ade80" }}>Approve</button>
                      <button className="text-xs px-2 py-1 rounded" style={{ background: "rgba(248,113,113,0.1)", color: "#f87171" }}>Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
