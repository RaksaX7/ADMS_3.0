import { Users, UserCheck, UserX, Search, Filter, Plus, Mail, Phone } from "lucide-react";

const employees = [
  { id: "EMP-001", name: "Alice Johnson", dept: "Engineering", role: "Senior Developer", email: "alice@company.com", phone: "+1 555-0101", status: "Active", joined: "Jan 2022" },
  { id: "EMP-002", name: "Bob Martinez", dept: "Marketing", role: "Marketing Manager", email: "bob@company.com", phone: "+1 555-0102", status: "Active", joined: "Mar 2021" },
  { id: "EMP-003", name: "Carol White", dept: "HR", role: "HR Specialist", email: "carol@company.com", phone: "+1 555-0103", status: "On Leave", joined: "Jun 2020" },
  { id: "EMP-004", name: "David Kim", dept: "Finance", role: "Financial Analyst", email: "david@company.com", phone: "+1 555-0104", status: "Active", joined: "Sep 2023" },
  { id: "EMP-005", name: "Eva Nguyen", dept: "Design", role: "UI/UX Designer", email: "eva@company.com", phone: "+1 555-0105", status: "Active", joined: "Feb 2022" },
  { id: "EMP-006", name: "Frank Lee", dept: "Engineering", role: "DevOps Engineer", email: "frank@company.com", phone: "+1 555-0106", status: "Inactive", joined: "Nov 2019" },
  { id: "EMP-007", name: "Grace Patel", dept: "Sales", role: "Account Executive", email: "grace@company.com", phone: "+1 555-0107", status: "Active", joined: "Apr 2023" },
];

const statusColor: Record<string, string> = {
  Active: "#4ade80",
  "On Leave": "#c084fc",
  Inactive: "#f87171",
};

const initials = (name: string) => name.split(" ").map(n => n[0]).join("");
const avatarColors = ["#0ea5e9", "#2dd4bf", "#c084fc", "#f59e0b", "#4ade80", "#f87171", "#818cf8"];

export function Employees() {
  return (
    <div className="px-6 py-6 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-white" style={{ fontSize: 22, fontWeight: 700 }}>Employee Management</h2>
          <p className="text-slate-400 text-sm mt-1">Manage your organization's workforce records</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all"
          style={{ background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.3)", color: "#2dd4bf", fontWeight: 600 }}>
          <Plus style={{ width: 15, height: 15 }} /> Add Employee
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "TOTAL EMPLOYEES", value: 247, color: "#2dd4bf", icon: Users },
          { label: "ACTIVE", value: 230, color: "#4ade80", icon: UserCheck },
          { label: "INACTIVE / ON LEAVE", value: 17, color: "#f87171", icon: UserX },
        ].map((s) => {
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
          <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>All Employees</h3>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" style={{ width: 14, height: 14 }} />
              <input placeholder="Search employees..." className="text-slate-300 placeholder-slate-500 pl-8 pr-3 py-1.5 rounded-lg text-sm"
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
                {["Employee", "Department", "Role", "Contact", "Status", "Joined", "Actions"].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-slate-500 text-xs" style={{ fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {employees.map((emp, i) => (
                <tr key={emp.id} style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs"
                        style={{ background: avatarColors[i % avatarColors.length], fontWeight: 700 }}>
                        {initials(emp.name)}
                      </div>
                      <div>
                        <p className="text-white text-sm" style={{ fontWeight: 500 }}>{emp.name}</p>
                        <p className="text-slate-500 text-xs">{emp.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-400 text-sm">{emp.dept}</td>
                  <td className="px-5 py-3 text-slate-300 text-sm">{emp.role}</td>
                  <td className="px-5 py-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                        <Mail style={{ width: 11, height: 11 }} />{emp.email}
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                        <Phone style={{ width: 11, height: 11 }} />{emp.phone}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className="px-2.5 py-1 rounded-full text-xs"
                      style={{ background: `${statusColor[emp.status]}18`, color: statusColor[emp.status], fontWeight: 600 }}>
                      {emp.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-500 text-xs">{emp.joined}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button className="text-xs px-2 py-1 rounded" style={{ background: "rgba(96,165,250,0.1)", color: "#60a5fa" }}>View</button>
                      <button className="text-xs px-2 py-1 rounded" style={{ background: "rgba(251,191,36,0.1)", color: "#fbbf24" }}>Edit</button>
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
