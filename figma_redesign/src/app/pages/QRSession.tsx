import { useState, useEffect, useRef } from "react";
import { QrCode, Play, Square, RefreshCw, Users, Clock, CheckCircle, Wifi, UserCheck, RotateCw } from "lucide-react";

const recentSessions = [
  { id: "SES-018", date: "Mar 10, 2026", start: "09:00 AM", end: "09:15 AM", scans: 87, status: "Completed", color: "#4ade80" },
  { id: "SES-017", date: "Mar 9, 2026", start: "09:01 AM", end: "09:17 AM", scans: 91, status: "Completed", color: "#4ade80" },
  { id: "SES-016", date: "Mar 8, 2026", start: "08:58 AM", end: "09:14 AM", scans: 79, status: "Completed", color: "#4ade80" },
  { id: "SES-015", date: "Mar 7, 2026", start: "09:03 AM", end: "—", scans: 12, status: "Cancelled", color: "#f87171" },
];

const MOCK_EMPLOYEES = [
  { id: "EMP-042", name: "Alice Johnson",    dept: "Engineering",  avatar: "AJ" },
  { id: "EMP-017", name: "Brian Torres",     dept: "Marketing",    avatar: "BT" },
  { id: "EMP-088", name: "Catherine Lee",    dept: "HR",           avatar: "CL" },
  { id: "EMP-031", name: "David Nguyen",     dept: "Finance",      avatar: "DN" },
  { id: "EMP-055", name: "Elena Rivera",     dept: "Engineering",  avatar: "ER" },
  { id: "EMP-023", name: "Frank Okafor",     dept: "Operations",   avatar: "FO" },
  { id: "EMP-069", name: "Grace Hwang",      dept: "Design",       avatar: "GH" },
  { id: "EMP-011", name: "Hiro Yamamoto",    dept: "Engineering",  avatar: "HY" },
  { id: "EMP-094", name: "Isla Fernandez",   dept: "Legal",        avatar: "IF" },
  { id: "EMP-038", name: "James Osei",       dept: "Sales",        avatar: "JO" },
  { id: "EMP-062", name: "Karen Patel",      dept: "Marketing",    avatar: "KP" },
  { id: "EMP-007", name: "Lucas Müller",     dept: "Finance",      avatar: "LM" },
];

const DEPT_COLORS: Record<string, string> = {
  Engineering:  "#2dd4bf",
  Marketing:    "#c084fc",
  HR:           "#f472b6",
  Finance:      "#fb923c",
  Operations:   "#60a5fa",
  Design:       "#facc15",
  Legal:        "#a78bfa",
  Sales:        "#4ade80",
};

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function avatarColor(initials: string) {
  const colors = ["#2dd4bf", "#c084fc", "#f472b6", "#fb923c", "#60a5fa", "#4ade80"];
  let sum = 0;
  for (const ch of initials) sum += ch.charCodeAt(0);
  return colors[sum % colors.length];
}

interface AttendanceEntry {
  uid: string;
  emp: typeof MOCK_EMPLOYEES[0];
  time: string;
}

export function QRSession() {
  const [isActive, setIsActive] = useState(false);
  const [attendanceList, setAttendanceList] = useState<AttendanceEntry[]>([]);
  const [scanCount, setScanCount] = useState(87);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const usedRef = useRef<Set<string>>(new Set());
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isActive && autoRefresh) {
      // Immediately add 3 quick entries to feel "live"
      const addEntry = () => {
        const available = MOCK_EMPLOYEES.filter(e => !usedRef.current.has(e.id));
        if (available.length === 0) return;
        const emp = available[Math.floor(Math.random() * available.length)];
        usedRef.current.add(emp.id);
        const entry: AttendanceEntry = { uid: `${emp.id}-${Date.now()}`, emp, time: nowTime() };
        setAttendanceList(prev => [entry, ...prev]);
        setScanCount(prev => prev + 1);
        setTimeout(() => {
          listRef.current?.querySelector(".live-row")?.classList.add("opacity-100");
        }, 50);
      };

      addEntry();
      intervalRef.current = setInterval(addEntry, 3500);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isActive, autoRefresh]);

  const handleToggle = () => {
    if (isActive) {
      setIsActive(false);
    } else {
      setAttendanceList([]);
      usedRef.current = new Set();
      setScanCount(87);
      setIsActive(true);
    }
  };

  const handleManualRefresh = () => {
    if (spinning) return;
    setSpinning(true);
    setTimeout(() => setSpinning(false), 700);
    const available = MOCK_EMPLOYEES.filter(e => !usedRef.current.has(e.id));
    if (available.length === 0) return;
    const emp = available[Math.floor(Math.random() * available.length)];
    usedRef.current.add(emp.id);
    const entry: AttendanceEntry = { uid: `${emp.id}-${Date.now()}`, emp, time: nowTime() };
    setAttendanceList(prev => [entry, ...prev]);
    setScanCount(prev => prev + 1);
  };

  return (
    <div className="px-6 py-6 space-y-6">
      <div>
        <h2 className="text-white" style={{ fontSize: 22, fontWeight: 700 }}>QR Session</h2>
        <p className="text-slate-400 text-sm mt-1">Generate QR codes for employee attendance check-in</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "TOTAL SESSIONS", value: 18, color: "#2dd4bf", icon: QrCode },
          { label: "TODAY'S SCANS", value: scanCount, color: "#4ade80", icon: Users },
          { label: "AVG DURATION", value: "14m", color: "#c084fc", icon: Clock },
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* QR Display panel */}
        <div className="rounded-xl p-6 flex flex-col items-center"
          style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>
          <h3 className="text-white mb-1 self-start" style={{ fontWeight: 700, fontSize: 15 }}>Active QR Code</h3>
          <p className="text-slate-500 text-xs mb-6 self-start">Employees scan this QR to mark attendance</p>

          {isActive ? (
            <div className="relative">
              {/* Simulated QR Code */}
              <div className="w-48 h-48 rounded-xl p-3 mb-4" style={{ background: "#fff" }}>
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  {/* QR pattern simulation */}
                  {Array.from({ length: 10 }).map((_, r) =>
                    Array.from({ length: 10 }).map((_, c) => (
                      Math.random() > 0.5 ? (
                        <rect key={`${r}-${c}`} x={c * 10} y={r * 10} width={9} height={9} fill="#000" rx={1} />
                      ) : null
                    ))
                  )}
                  {/* Corner marks */}
                  <rect x={0} y={0} width={30} height={30} fill="none" stroke="#000" strokeWidth={3} />
                  <rect x={5} y={5} width={20} height={20} fill="#000" />
                  <rect x={70} y={0} width={30} height={30} fill="none" stroke="#000" strokeWidth={3} />
                  <rect x={75} y={5} width={20} height={20} fill="#000" />
                  <rect x={0} y={70} width={30} height={30} fill="none" stroke="#000" strokeWidth={3} />
                  <rect x={5} y={75} width={20} height={20} fill="#000" />
                </svg>
              </div>
              <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: "#4ade80" }}>
                <span className="text-white" style={{ fontSize: 9, fontWeight: 900 }}>✓</span>
              </div>
            </div>
          ) : (
            <div className="w-48 h-48 rounded-xl flex flex-col items-center justify-center mb-4"
              style={{ background: "rgba(255,255,255,0.03)", border: "2px dashed rgba(255,255,255,0.1)" }}>
              <QrCode className="text-slate-600 mb-2" style={{ width: 48, height: 48 }} />
              <p className="text-slate-500 text-xs">No active session</p>
            </div>
          )}

          <div className="flex items-center gap-3 w-full">
            <button
              onClick={handleToggle}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all text-sm"
              style={{
                background: isActive ? "rgba(248,113,113,0.1)" : "rgba(45,212,191,0.1)",
                border: `1px solid ${isActive ? "rgba(248,113,113,0.3)" : "rgba(45,212,191,0.3)"}`,
                color: isActive ? "#f87171" : "#2dd4bf",
                fontWeight: 600,
              }}
            >
              {isActive ? <><Square style={{ width: 15, height: 15 }} /> Stop Session</> : <><Play style={{ width: 15, height: 15 }} /> Start Session</>}
            </button>
            {isActive && (
              <button className="w-11 h-11 rounded-xl flex items-center justify-center transition-all"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "#64748b" }}>
                <RefreshCw style={{ width: 16, height: 16 }} />
              </button>
            )}
          </div>

          {isActive && (
            <div className="flex items-center gap-2 mt-3 px-3 py-2 rounded-lg w-full"
              style={{ background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.2)" }}>
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-xs" style={{ fontWeight: 600 }}>Session Active — {scanCount} scans so far</span>
            </div>
          )}
        </div>

        {/* Recent sessions */}
        <div className="rounded-xl overflow-hidden"
          style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>Recent Sessions</h3>
            <p className="text-slate-500 text-xs mt-0.5">Last 7 days of QR sessions</p>
          </div>
          <div className="divide-y" style={{ divideColor: "rgba(255,255,255,0.04)" }}>
            {recentSessions.map((s) => (
              <div key={s.id} className="flex items-center justify-between px-5 py-4 hover:bg-white/[0.02] transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: `${s.color}18` }}>
                    <CheckCircle style={{ width: 16, height: 16, color: s.color }} />
                  </div>
                  <div>
                    <p className="text-white text-sm" style={{ fontWeight: 500 }}>{s.id}</p>
                    <p className="text-slate-500 text-xs">{s.date} · {s.start} – {s.end}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white text-sm" style={{ fontWeight: 600 }}>{s.scans} scans</p>
                  <span className="text-xs" style={{ color: s.color, fontWeight: 600 }}>{s.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Attendance List */}
      <div className="rounded-xl overflow-hidden" style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(45,212,191,0.12)" }}>
              <UserCheck style={{ width: 15, height: 15, color: "#2dd4bf" }} />
            </div>
            <div>
              <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>Live Attendance</h3>
              <p className="text-slate-500 text-xs mt-0.5">Real-time check-in feed</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Manual Refresh button */}
            <button
              onClick={handleManualRefresh}
              title="Manual Refresh"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: spinning ? "#2dd4bf" : "#64748b",
              }}
            >
              <RotateCw
                style={{
                  width: 13,
                  height: 13,
                  transition: "transform 0.6s ease",
                  transform: spinning ? "rotate(360deg)" : "rotate(0deg)",
                }}
              />
              <span className="text-xs" style={{ fontWeight: 600 }}>Refresh</span>
            </button>

            {/* Auto Refresh toggle */}
            <button
              onClick={() => setAutoRefresh(v => !v)}
              title="Toggle Auto Refresh"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all"
              style={{
                background: autoRefresh ? "rgba(45,212,191,0.1)" : "rgba(255,255,255,0.04)",
                border: `1px solid ${autoRefresh ? "rgba(45,212,191,0.3)" : "rgba(255,255,255,0.08)"}`,
                color: autoRefresh ? "#2dd4bf" : "#64748b",
              }}
            >
              <RefreshCw style={{ width: 13, height: 13 }} />
              <span className="text-xs" style={{ fontWeight: 600 }}>Auto</span>
              {/* pill indicator */}
              <span
                className="ml-0.5 px-1.5 py-0.5 rounded-full text-white"
                style={{ fontSize: 9, fontWeight: 800, background: autoRefresh ? "#2dd4bf" : "#334155" }}
              >
                {autoRefresh ? "ON" : "OFF"}
              </span>
            </button>

            {/* divider */}
            <div className="w-px h-4 mx-1" style={{ background: "rgba(255,255,255,0.08)" }} />

            {isActive ? (
              <>
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-green-400 text-xs" style={{ fontWeight: 600 }}>LIVE</span>
              </>
            ) : (
              <>
                <Wifi style={{ width: 13, height: 13, color: "#475569" }} />
                <span className="text-slate-500 text-xs" style={{ fontWeight: 600 }}>IDLE</span>
              </>
            )}
            <div className="ml-3 px-2.5 py-1 rounded-full text-xs" style={{ background: "rgba(45,212,191,0.1)", color: "#2dd4bf", fontWeight: 700 }}>
              {attendanceList.length} checked in
            </div>
          </div>
        </div>

        {/* Table header */}
        <div className="grid px-5 py-2.5 text-xs tracking-wider" style={{
          gridTemplateColumns: "2fr 1.2fr 1.2fr 1fr",
          color: "#475569",
          fontWeight: 700,
          borderBottom: "1px solid rgba(255,255,255,0.04)",
          background: "rgba(255,255,255,0.02)",
        }}>
          <span>EMPLOYEE</span>
          <span>DEPARTMENT</span>
          <span>EMP ID</span>
          <span className="text-right">CHECK-IN TIME</span>
        </div>

        {/* Rows */}
        <div ref={listRef} className="overflow-y-auto" style={{ maxHeight: 340 }}>
          {attendanceList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.04)" }}>
                <QrCode style={{ width: 26, height: 26, color: "#334155" }} />
              </div>
              <p className="text-slate-500 text-sm">No check-ins yet</p>
              <p className="text-slate-600 text-xs">Start a QR session to begin tracking attendance</p>
            </div>
          ) : (
            attendanceList.map((entry, idx) => {
              const deptColor = DEPT_COLORS[entry.emp.dept] ?? "#2dd4bf";
              const ac = avatarColor(entry.emp.avatar);
              const isNew = idx === 0;
              return (
                <div
                  key={entry.uid}
                  className="live-row grid px-5 py-3 items-center hover:bg-white/[0.02] transition-all"
                  style={{
                    gridTemplateColumns: "2fr 1.2fr 1.2fr 1fr",
                    borderBottom: "1px solid rgba(255,255,255,0.03)",
                    animation: isNew ? "slideInRow 0.35s ease" : undefined,
                    background: isNew ? "rgba(45,212,191,0.04)" : undefined,
                  }}
                >
                  {/* Name + Avatar */}
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs"
                      style={{ background: `${ac}22`, color: ac, fontWeight: 700 }}>
                      {entry.emp.avatar}
                    </div>
                    <span className="text-white text-sm" style={{ fontWeight: 500 }}>{entry.emp.name}</span>
                    {isNew && (
                      <span className="px-1.5 py-0.5 rounded text-white" style={{ fontSize: 9, background: "#2dd4bf", fontWeight: 800 }}>NEW</span>
                    )}
                  </div>

                  {/* Dept */}
                  <div>
                    <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: `${deptColor}18`, color: deptColor, fontWeight: 600 }}>
                      {entry.emp.dept}
                    </span>
                  </div>

                  {/* ID */}
                  <span className="text-slate-400 text-xs" style={{ fontWeight: 500 }}>{entry.emp.id}</span>

                  {/* Time */}
                  <div className="text-right flex items-center justify-end gap-1.5">
                    <CheckCircle style={{ width: 12, height: 12, color: "#4ade80" }} />
                    <span className="text-slate-300 text-xs" style={{ fontWeight: 500 }}>{entry.time}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {attendanceList.length > 0 && (
          <div className="px-5 py-3 flex items-center justify-between"
            style={{ borderTop: "1px solid rgba(255,255,255,0.04)", background: "rgba(255,255,255,0.01)" }}>
            <span className="text-slate-500 text-xs">Showing latest {attendanceList.length} check-in{attendanceList.length !== 1 ? "s" : ""}</span>
            {!isActive && attendanceList.length > 0 && (
              <span className="text-slate-600 text-xs">Session ended</span>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideInRow {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}