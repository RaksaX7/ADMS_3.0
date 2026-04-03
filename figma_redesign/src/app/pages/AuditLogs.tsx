import { Shield, Search, Filter, User, Settings, LogIn, LogOut, Edit, Trash2 } from "lucide-react";

const logs = [
  { id: 1, user: "admin", action: "User Login", resource: "Auth System", ip: "192.168.1.10", time: "10:42 AM", date: "Mar 10, 2026", type: "auth", color: "#4ade80" },
  { id: 2, user: "hr_manager", action: "Employee Record Updated", resource: "Employees / EMP-042", ip: "192.168.1.23", time: "10:35 AM", date: "Mar 10, 2026", type: "edit", color: "#60a5fa" },
  { id: 3, user: "admin", action: "Leave Request Approved", resource: "Leave / LR-002", ip: "192.168.1.10", time: "09:58 AM", date: "Mar 10, 2026", type: "action", color: "#2dd4bf" },
  { id: 4, user: "system", action: "QR Session Started", resource: "QR Sessions / SES-018", ip: "10.0.0.1", time: "09:00 AM", date: "Mar 10, 2026", type: "system", color: "#c084fc" },
  { id: 5, user: "hr_manager", action: "User Logout", resource: "Auth System", ip: "192.168.1.23", time: "06:02 PM", date: "Mar 9, 2026", type: "auth", color: "#64748b" },
  { id: 6, user: "admin", action: "Settings Changed", resource: "System Settings", ip: "192.168.1.10", time: "03:15 PM", date: "Mar 9, 2026", type: "settings", color: "#fbbf24" },
  { id: 7, user: "admin", action: "Employee Deleted", resource: "Employees / EMP-011", ip: "192.168.1.10", time: "02:47 PM", date: "Mar 9, 2026", type: "delete", color: "#f87171" },
  { id: 8, user: "system", action: "Attendance Report Generated", resource: "Reports / RPT-024", ip: "10.0.0.1", time: "12:00 PM", date: "Mar 9, 2026", type: "system", color: "#c084fc" },
];

const actionIcons: Record<string, React.ElementType> = {
  auth: LogIn,
  edit: Edit,
  action: Settings,
  system: Shield,
  settings: Settings,
  delete: Trash2,
};

export function AuditLogs() {
  return (
    <div className="px-6 py-6 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-white" style={{ fontSize: 22, fontWeight: 700 }}>Audit Logs</h2>
          <p className="text-slate-400 text-sm mt-1">Complete system activity and security event trail</p>
        </div>
        <button className="px-4 py-2 rounded-lg text-sm transition-all"
          style={{ background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.3)", color: "#2dd4bf", fontWeight: 600 }}>
          Export Logs
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "TOTAL EVENTS", value: 1284, color: "#60a5fa" },
          { label: "TODAY'S EVENTS", value: 47, color: "#2dd4bf" },
          { label: "SECURITY ALERTS", value: 2, color: "#f87171" },
          { label: "ACTIVE USERS", value: 12, color: "#4ade80" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl p-4" style={{ background: "#111827", border: `1px solid ${s.color}30` }}>
            <p className="text-xs tracking-widest mb-2" style={{ color: s.color, fontWeight: 700 }}>{s.label}</p>
            <p className="text-white" style={{ fontSize: 32, fontWeight: 800, lineHeight: 1 }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Logs table */}
      <div className="rounded-xl overflow-hidden" style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>Recent Activity</h3>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" style={{ width: 14, height: 14 }} />
              <input placeholder="Search logs..." className="text-slate-300 placeholder-slate-500 pl-8 pr-3 py-1.5 rounded-lg text-sm"
                style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.08)", outline: "none" }} />
            </div>
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm"
              style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.08)", color: "#64748b" }}>
              <Filter style={{ width: 13, height: 13 }} /> Filter
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: "rgba(255,255,255,0.02)" }}>
                {["#", "User", "Action", "Resource", "IP Address", "Time", "Date"].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-slate-500 text-xs" style={{ fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => {
                const ActionIcon = actionIcons[log.type] || Shield;
                return (
                  <tr key={log.id} style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3 text-slate-600 text-xs">{log.id}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ background: "rgba(99,102,241,0.2)" }}>
                          <User style={{ width: 12, height: 12, color: "#818cf8" }} />
                        </div>
                        <span className="text-slate-300 text-sm">{log.user}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <ActionIcon style={{ width: 14, height: 14, color: log.color }} />
                        <span className="text-white text-sm" style={{ fontWeight: 500 }}>{log.action}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-400 text-xs">{log.resource}</td>
                    <td className="px-5 py-3 text-slate-500 text-xs font-mono">{log.ip}</td>
                    <td className="px-5 py-3 text-slate-400 text-xs">{log.time}</td>
                    <td className="px-5 py-3 text-slate-500 text-xs">{log.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
