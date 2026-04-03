import { ClipboardCheck, Search, Filter, Download, Calendar } from "lucide-react";

const records = [
  { id: "EMP-001", name: "Alice Johnson", dept: "Engineering", date: "Mar 10, 2026", checkIn: "08:52 AM", checkOut: "05:03 PM", break: "1h 00m", hours: "7h 11m", status: "Present", color: "#4ade80" },
  { id: "EMP-002", name: "Bob Martinez", dept: "Marketing", date: "Mar 10, 2026", checkIn: "09:34 AM", checkOut: "05:30 PM", break: "30m", hours: "7h 26m", status: "Late", color: "#fbbf24" },
  { id: "EMP-003", name: "Carol White", dept: "HR", date: "Mar 10, 2026", checkIn: "08:47 AM", checkOut: "04:55 PM", break: "1h 00m", hours: "7h 08m", status: "Present", color: "#4ade80" },
  { id: "EMP-004", name: "David Kim", dept: "Finance", date: "Mar 10, 2026", checkIn: "—", checkOut: "—", break: "—", hours: "—", status: "On Leave", color: "#c084fc" },
  { id: "EMP-005", name: "Eva Nguyen", dept: "Design", date: "Mar 10, 2026", checkIn: "08:59 AM", checkOut: "05:12 PM", break: "45m", hours: "7h 28m", status: "Present", color: "#4ade80" },
  { id: "EMP-006", name: "Frank Lee", dept: "Engineering", date: "Mar 10, 2026", checkIn: "—", checkOut: "—", break: "—", hours: "—", status: "Absent", color: "#f87171" },
  { id: "EMP-007", name: "Grace Patel", dept: "Sales", date: "Mar 10, 2026", checkIn: "09:01 AM", checkOut: "05:45 PM", break: "1h 00m", hours: "7h 44m", status: "Present", color: "#4ade80" },
];

const summaryStats = [
  { label: "PRESENT", value: 198, color: "#4ade80" },
  { label: "ABSENT", value: 20, color: "#f87171" },
  { label: "LATE", value: 15, color: "#fbbf24" },
  { label: "ON LEAVE", value: 12, color: "#c084fc" },
];

export function Attendance() {
  return (
    <div className="px-6 py-6 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-white" style={{ fontSize: 22, fontWeight: 700 }}>Attendance Records</h2>
          <p className="text-slate-400 text-sm mt-1">Daily attendance tracking and time management</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
            style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.08)", color: "#64748b" }}>
            <Calendar style={{ width: 14, height: 14 }} /> Mar 10, 2026
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
            style={{ background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.3)", color: "#2dd4bf", fontWeight: 600 }}>
            <Download style={{ width: 14, height: 14 }} /> Export
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryStats.map((s) => (
          <div key={s.label} className="relative overflow-hidden rounded-xl p-4"
            style={{ background: "#111827", border: `1px solid ${s.color}30` }}>
            <p className="text-xs tracking-widest mb-2" style={{ color: s.color, fontWeight: 700 }}>{s.label}</p>
            <p className="text-white" style={{ fontSize: 32, fontWeight: 800, lineHeight: 1 }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>
            Today's Attendance — March 10, 2026
          </h3>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" style={{ width: 14, height: 14 }} />
              <input placeholder="Search..." className="text-slate-300 placeholder-slate-500 pl-8 pr-3 py-1.5 rounded-lg text-sm"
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
                {["Employee", "Department", "Date", "Check-In", "Check-Out", "Break", "Hours", "Status"].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-slate-500 text-xs" style={{ fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-3">
                    <p className="text-white text-sm" style={{ fontWeight: 500 }}>{r.name}</p>
                    <p className="text-slate-500 text-xs">{r.id}</p>
                  </td>
                  <td className="px-5 py-3 text-slate-400 text-sm">{r.dept}</td>
                  <td className="px-5 py-3 text-slate-500 text-xs">{r.date}</td>
                  <td className="px-5 py-3 text-slate-300 text-sm">{r.checkIn}</td>
                  <td className="px-5 py-3 text-slate-300 text-sm">{r.checkOut}</td>
                  <td className="px-5 py-3 text-slate-400 text-sm">{r.break}</td>
                  <td className="px-5 py-3 text-slate-400 text-sm">{r.hours}</td>
                  <td className="px-5 py-3">
                    <span className="px-2.5 py-1 rounded-full text-xs"
                      style={{ background: `${r.color}18`, color: r.color, fontWeight: 600 }}>
                      {r.status}
                    </span>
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
