import { useState, useMemo } from "react";
import { Clock, Users, Sun, Moon, Sunset, UserPlus, X, Search, Check, ChevronRight } from "lucide-react";

/* ── Static data ── */
const SHIFTS = [
  { name: "Morning Shift", time: "06:00 AM – 02:00 PM", employees: 82,  color: "#fbbf24", icon: Sun    },
  { name: "Day Shift",     time: "09:00 AM – 05:00 PM", employees: 115, color: "#4ade80", icon: Clock  },
  { name: "Evening Shift", time: "02:00 PM – 10:00 PM", employees: 34,  color: "#c084fc", icon: Sunset },
  { name: "Night Shift",   time: "10:00 PM – 06:00 AM", employees: 16,  color: "#60a5fa", icon: Moon   },
];

const ALL_EMPLOYEES = [
  { id: "EMP-042", name: "Alice Johnson",   dept: "Engineering",  avatar: "AJ" },
  { id: "EMP-017", name: "Brian Torres",    dept: "Marketing",    avatar: "BT" },
  { id: "EMP-088", name: "Catherine Lee",   dept: "HR",           avatar: "CL" },
  { id: "EMP-031", name: "David Nguyen",    dept: "Finance",      avatar: "DN" },
  { id: "EMP-055", name: "Elena Rivera",    dept: "Engineering",  avatar: "ER" },
  { id: "EMP-023", name: "Frank Okafor",    dept: "Operations",   avatar: "FO" },
  { id: "EMP-069", name: "Grace Hwang",     dept: "Design",       avatar: "GH" },
  { id: "EMP-011", name: "Hiro Yamamoto",   dept: "Engineering",  avatar: "HY" },
  { id: "EMP-094", name: "Isla Fernandez",  dept: "Legal",        avatar: "IF" },
  { id: "EMP-038", name: "James Osei",      dept: "Sales",        avatar: "JO" },
  { id: "EMP-062", name: "Karen Patel",     dept: "Marketing",    avatar: "KP" },
  { id: "EMP-007", name: "Lucas Müller",    dept: "Finance",      avatar: "LM" },
  { id: "EMP-014", name: "Maya Singh",      dept: "HR",           avatar: "MS" },
  { id: "EMP-053", name: "Nathan Brooks",   dept: "Security",     avatar: "NB" },
  { id: "EMP-076", name: "Olivia Chen",     dept: "Engineering",  avatar: "OC" },
  { id: "EMP-029", name: "Paul Adeyemi",    dept: "Support",      avatar: "PA" },
  { id: "EMP-083", name: "Quinn Wallace",   dept: "Sales",        avatar: "QW" },
  { id: "EMP-045", name: "Rachel Kim",      dept: "Design",       avatar: "RK" },
  { id: "EMP-002", name: "Samuel Diaz",     dept: "Security",     avatar: "SD" },
  { id: "EMP-071", name: "Tina Larsson",    dept: "Support",      avatar: "TL" },
];

const DEPT_COLORS: Record<string, string> = {
  Engineering: "#2dd4bf", Marketing: "#c084fc", HR: "#f472b6",
  Finance: "#fb923c",     Operations: "#60a5fa", Design: "#facc15",
  Legal: "#a78bfa",       Sales: "#4ade80",      Security: "#f87171",
  Support: "#38bdf8",
};

const schedule = [
  { dept: "Engineering", mon: "Day",   tue: "Day",     wed: "Day",     thu: "Day",     fri: "Day",     sat: "Off",     sun: "Off"   },
  { dept: "Support",     mon: "Day",   tue: "Evening", wed: "Evening", thu: "Night",   fri: "Night",   sat: "Morning", sun: "Off"   },
  { dept: "Security",    mon: "Night", tue: "Night",   wed: "Morning", thu: "Morning", fri: "Evening", sat: "Evening", sun: "Night" },
  { dept: "HR",          mon: "Day",   tue: "Day",     wed: "Day",     thu: "Day",     fri: "Day",     sat: "Off",     sun: "Off"   },
  { dept: "Finance",     mon: "Day",   tue: "Day",     wed: "Day",     thu: "Day",     fri: "Day",     sat: "Off",     sun: "Off"   },
];

const shiftColors: Record<string, string> = {
  Day: "rgba(74,222,128,0.15)", Morning: "rgba(251,191,36,0.15)",
  Evening: "rgba(192,132,252,0.15)", Night: "rgba(96,165,250,0.15)",
  Off: "rgba(255,255,255,0.03)",
};
const shiftText: Record<string, string> = {
  Day: "#4ade80", Morning: "#fbbf24", Evening: "#c084fc", Night: "#60a5fa", Off: "#475569",
};

function avatarBg(initials: string) {
  const palette = ["#2dd4bf", "#c084fc", "#f472b6", "#fb923c", "#60a5fa", "#4ade80", "#a78bfa", "#facc15"];
  let n = 0; for (const ch of initials) n += ch.charCodeAt(0);
  return palette[n % palette.length];
}

type Employee = typeof ALL_EMPLOYEES[0];
type Assignments = Record<string, Employee[]>;

/* ── Modal ── */
function AssignModal({
  shiftName, shiftColor, current, onClose, onSave,
}: {
  shiftName: string;
  shiftColor: string;
  current: Employee[];
  onClose: () => void;
  onSave: (selected: Employee[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set(current.map(e => e.id)));
  const [deptFilter, setDeptFilter] = useState("All");

  const depts = useMemo(() => ["All", ...Array.from(new Set(ALL_EMPLOYEES.map(e => e.dept))).sort()], []);

  const filtered = useMemo(() =>
    ALL_EMPLOYEES.filter(e => {
      const q = query.toLowerCase();
      const matchQ = !q || e.name.toLowerCase().includes(q) || e.id.toLowerCase().includes(q) || e.dept.toLowerCase().includes(q);
      const matchD = deptFilter === "All" || e.dept === deptFilter;
      return matchQ && matchD;
    }),
    [query, deptFilter]
  );

  const toggle = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectedEmployees = ALL_EMPLOYEES.filter(e => selected.has(e.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-lg rounded-2xl overflow-hidden flex flex-col"
        style={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.08)", maxHeight: "88vh" }}>

        {/* Modal header */}
        <div className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "#111827" }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: `${shiftColor}18` }}>
              <UserPlus style={{ width: 16, height: 16, color: shiftColor }} />
            </div>
            <div>
              <p className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>Assign Employees</p>
              <p className="text-slate-500 text-xs mt-0.5">
                <span style={{ color: shiftColor, fontWeight: 600 }}>{shiftName}</span>
                {" "}· {selected.size} selected
              </p>
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-white/10"
            style={{ color: "#64748b" }}>
            <X style={{ width: 16, height: 16 }} />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 pt-4 pb-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2" style={{ width: 14, height: 14, color: "#475569" }} />
            <input
              type="text"
              placeholder="Search by name, ID or department..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm text-white outline-none transition-all"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                caretColor: shiftColor,
              }}
            />
          </div>
          {/* Dept filter pills */}
          <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            {depts.map(d => (
              <button key={d} onClick={() => setDeptFilter(d)}
                className="flex-shrink-0 px-2.5 py-1 rounded-full text-xs transition-all"
                style={{
                  background: deptFilter === d ? `${shiftColor}20` : "rgba(255,255,255,0.04)",
                  border: `1px solid ${deptFilter === d ? `${shiftColor}50` : "rgba(255,255,255,0.07)"}`,
                  color: deptFilter === d ? shiftColor : "#64748b",
                  fontWeight: deptFilter === d ? 700 : 500,
                }}>
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Employee list */}
        <div className="overflow-y-auto flex-1" style={{ scrollbarWidth: "thin", scrollbarColor: "#1e293b transparent" }}>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2">
              <Users style={{ width: 28, height: 28, color: "#334155" }} />
              <p className="text-slate-500 text-sm">No employees found</p>
            </div>
          ) : (
            filtered.map(emp => {
              const isSelected = selected.has(emp.id);
              const ac = avatarBg(emp.avatar);
              const dc = DEPT_COLORS[emp.dept] ?? "#2dd4bf";
              return (
                <div key={emp.id}
                  onClick={() => toggle(emp.id)}
                  className="flex items-center gap-3 px-5 py-3 cursor-pointer transition-all"
                  style={{
                    borderBottom: "1px solid rgba(255,255,255,0.03)",
                    background: isSelected ? `${shiftColor}08` : "transparent",
                  }}
                  onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.02)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = isSelected ? `${shiftColor}08` : "transparent"; }}
                >
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-xs"
                    style={{ background: `${ac}22`, color: ac, fontWeight: 700 }}>
                    {emp.avatar}
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm" style={{ fontWeight: 500 }}>{emp.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-slate-500 text-xs">{emp.id}</span>
                      <span className="px-1.5 py-0.5 rounded-full text-xs"
                        style={{ background: `${dc}18`, color: dc, fontWeight: 600 }}>
                        {emp.dept}
                      </span>
                    </div>
                  </div>
                  {/* Checkbox */}
                  <div className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all"
                    style={{
                      background: isSelected ? shiftColor : "rgba(255,255,255,0.06)",
                      border: `1.5px solid ${isSelected ? shiftColor : "rgba(255,255,255,0.12)"}`,
                    }}>
                    {isSelected && <Check style={{ width: 11, height: 11, color: "#000", strokeWidth: 3 }} />}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 flex items-center justify-between gap-3"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)", background: "#111827" }}>
          <p className="text-slate-500 text-xs">
            {selected.size > 0
              ? <><span style={{ color: shiftColor, fontWeight: 700 }}>{selected.size}</span> employee{selected.size !== 1 ? "s" : ""} selected</>
              : "No employees selected"}
          </p>
          <div className="flex items-center gap-2">
            <button onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm transition-all"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "#94a3b8", fontWeight: 600 }}>
              Cancel
            </button>
            <button
              onClick={() => onSave(selectedEmployees)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all"
              style={{ background: shiftColor, color: "#000", fontWeight: 700 }}>
              <UserPlus style={{ width: 14, height: 14 }} />
              Assign {selected.size > 0 ? `(${selected.size})` : ""}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Main page ── */
export function ShiftManagement() {
  const [modal, setModal] = useState<{ shiftName: string; shiftColor: string } | null>(null);
  const [assignments, setAssignments] = useState<Assignments>({});
  const [toast, setToast] = useState<{ msg: string; color: string } | null>(null);

  const openModal = (shiftName: string, shiftColor: string) => {
    setModal({ shiftName, shiftColor });
  };

  const handleSave = (shiftName: string, shiftColor: string, employees: Employee[]) => {
    setAssignments(prev => ({ ...prev, [shiftName]: employees }));
    setModal(null);
    setToast({ msg: `${employees.length} employee${employees.length !== 1 ? "s" : ""} assigned to ${shiftName}`, color: shiftColor });
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="px-6 py-6 space-y-6">
      <div>
        <h2 className="text-white" style={{ fontSize: 22, fontWeight: 700 }}>Shift Management</h2>
        <p className="text-slate-400 text-sm mt-1">Manage employee shift schedules and assignments</p>
      </div>

      {/* Shift cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {SHIFTS.map((s) => {
          const Icon = s.icon;
          const assigned = assignments[s.name] ?? [];
          const total = s.employees + assigned.length;
          return (
            <div key={s.name} className="relative overflow-hidden rounded-xl p-5 flex flex-col"
              style={{ background: "#111827", border: `1px solid ${s.color}30` }}>
              <Icon className="absolute -right-2 -bottom-2 opacity-10" style={{ width: 64, height: 64, color: s.color }} />
              <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3" style={{ background: `${s.color}18` }}>
                <Icon style={{ width: 20, height: 20, color: s.color }} />
              </div>
              <p className="text-white mb-1" style={{ fontWeight: 700, fontSize: 15 }}>{s.name}</p>
              <p className="text-slate-500 text-xs mb-3">{s.time}</p>
              <div className="flex items-center gap-1.5 mb-3">
                <Users style={{ width: 13, height: 13, color: s.color }} />
                <span className="text-sm" style={{ color: s.color, fontWeight: 600 }}>{total} employees</span>
                {assigned.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-white"
                    style={{ fontSize: 9, background: s.color, color: "#000", fontWeight: 800 }}>
                    +{assigned.length} new
                  </span>
                )}
              </div>

              {/* Recently assigned avatars */}
              {assigned.length > 0 && (
                <div className="flex items-center gap-1 mb-3">
                  {assigned.slice(0, 5).map(e => {
                    const ac = avatarBg(e.avatar);
                    return (
                      <div key={e.id} title={e.name}
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white border-2 flex-shrink-0"
                        style={{ fontSize: 8, fontWeight: 700, background: `${ac}44`, borderColor: "#111827", color: ac }}>
                        {e.avatar}
                      </div>
                    );
                  })}
                  {assigned.length > 5 && (
                    <div className="w-6 h-6 rounded-full flex items-center justify-center border-2"
                      style={{ fontSize: 8, fontWeight: 700, background: "rgba(255,255,255,0.06)", borderColor: "#111827", color: "#94a3b8" }}>
                      +{assigned.length - 5}
                    </div>
                  )}
                </div>
              )}

              {/* Assign button */}
              <button
                onClick={() => openModal(s.name, s.color)}
                className="relative z-10 flex items-center justify-center gap-1.5 w-full py-2 rounded-lg text-xs transition-all"
                style={{
                  background: `${s.color}14`,
                  border: `1px solid ${s.color}35`,
                  color: s.color,
                  fontWeight: 700,
                }}>
                <UserPlus style={{ width: 13, height: 13 }} />
                Assign Employee
                <ChevronRight style={{ width: 12, height: 12, marginLeft: "auto" }} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Assigned employees summary */}
      {Object.keys(assignments).some(k => assignments[k].length > 0) && (
        <div className="rounded-xl overflow-hidden" style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>Recent Assignments</h3>
            <p className="text-slate-500 text-xs mt-0.5">Employees assigned to shifts in this session</p>
          </div>
          <div className="divide-y" style={{ divideColor: "rgba(255,255,255,0.04)" }}>
            {SHIFTS.flatMap(s =>
              (assignments[s.name] ?? []).map(emp => {
                const ac = avatarBg(emp.avatar);
                const dc = DEPT_COLORS[emp.dept] ?? "#2dd4bf";
                return (
                  <div key={`${s.name}-${emp.id}`}
                    className="flex items-center justify-between px-5 py-3 hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs flex-shrink-0"
                        style={{ background: `${ac}22`, color: ac, fontWeight: 700 }}>
                        {emp.avatar}
                      </div>
                      <div>
                        <p className="text-white text-sm" style={{ fontWeight: 500 }}>{emp.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-slate-500 text-xs">{emp.id}</span>
                          <span className="px-1.5 py-0.5 rounded-full text-xs"
                            style={{ background: `${dc}18`, color: dc, fontWeight: 600 }}>
                            {emp.dept}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg text-xs"
                        style={{ background: `${s.color}18`, color: s.color, fontWeight: 600 }}>
                        {s.name}
                      </span>
                      <span className="text-slate-500 text-xs">{s.time}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Weekly schedule */}
      <div className="rounded-xl overflow-hidden" style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>Weekly Schedule</h3>
          <p className="text-slate-500 text-xs mt-0.5">Current week — March 10–16, 2026</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: "rgba(255,255,255,0.02)" }}>
                {["Department", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-slate-500 text-xs" style={{ fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {schedule.map((row) => (
                <tr key={row.dept} style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                  <td className="px-4 py-3 text-white text-sm" style={{ fontWeight: 500 }}>{row.dept}</td>
                  {[row.mon, row.tue, row.wed, row.thu, row.fri, row.sat, row.sun].map((day, i) => (
                    <td key={i} className="px-4 py-3">
                      <span className="px-2 py-1 rounded text-xs"
                        style={{ background: shiftColors[day] || "transparent", color: shiftText[day] || "#fff", fontWeight: 600 }}>
                        {day}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign modal */}
      {modal && (
        <AssignModal
          shiftName={modal.shiftName}
          shiftColor={modal.shiftColor}
          current={assignments[modal.shiftName] ?? []}
          onClose={() => setModal(null)}
          onSave={(employees) => handleSave(modal.shiftName, modal.shiftColor, employees)}
        />
      )}

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl"
          style={{
            background: "#111827",
            border: `1px solid ${toast.color}40`,
            animation: "slideUp 0.3s ease",
          }}>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: `${toast.color}20` }}>
            <Check style={{ width: 14, height: 14, color: toast.color, strokeWidth: 3 }} />
          </div>
          <p className="text-white text-sm" style={{ fontWeight: 500 }}>{toast.msg}</p>
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
