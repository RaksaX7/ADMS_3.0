import { useState, useMemo } from "react";
import {
  CalendarDays, Plus, ChevronLeft, ChevronRight,
  Gift, Trash2, X, Check, Globe, Star, Flag,
} from "lucide-react";

/* ── Types ── */
type HolidayType = "Public Holiday" | "Optional" | "Company";

interface Holiday {
  id: string;
  date: string;       // "MMM D" e.g. "Jan 1"
  month: number;      // 0-indexed
  day: number;
  name: string;
  type: HolidayType;
}

/* ── Initial data ── */
const INITIAL: Holiday[] = [
  { id: "1",  date: "Jan 1",  month: 0,  day: 1,  name: "New Year's Day",    type: "Public Holiday" },
  { id: "2",  date: "Feb 14", month: 1,  day: 14, name: "Valentine's Day",   type: "Optional"       },
  { id: "3",  date: "Mar 17", month: 2,  day: 17, name: "St. Patrick's Day", type: "Optional"       },
  { id: "4",  date: "Apr 18", month: 3,  day: 18, name: "Good Friday",       type: "Public Holiday" },
  { id: "5",  date: "Apr 21", month: 3,  day: 21, name: "Easter Monday",     type: "Public Holiday" },
  { id: "6",  date: "May 1",  month: 4,  day: 1,  name: "Labour Day",        type: "Public Holiday" },
  { id: "7",  date: "May 26", month: 4,  day: 26, name: "Memorial Day",      type: "Public Holiday" },
  { id: "8",  date: "Jul 4",  month: 6,  day: 4,  name: "Independence Day",  type: "Public Holiday" },
  { id: "9",  date: "Sep 1",  month: 8,  day: 1,  name: "Labor Day",         type: "Public Holiday" },
  { id: "10", date: "Nov 27", month: 10, day: 27, name: "Thanksgiving",      type: "Public Holiday" },
  { id: "11", date: "Dec 24", month: 11, day: 24, name: "Christmas Eve",     type: "Optional"       },
  { id: "12", date: "Dec 25", month: 11, day: 25, name: "Christmas Day",     type: "Public Holiday" },
];

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

const TYPE_CONFIG: Record<HolidayType, { color: string; icon: typeof Globe; label: string }> = {
  "Public Holiday": { color: "#2dd4bf", icon: Globe,  label: "Public Holiday" },
  "Optional":       { color: "#c084fc", icon: Star,   label: "Optional"       },
  "Company":        { color: "#fbbf24", icon: Flag,   label: "Company"        },
};

/* ── Add Holiday Modal ── */
function AddHolidayModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (h: Holiday) => void;
}) {
  const [name, setName]   = useState("");
  const [month, setMonth] = useState(new Date().getMonth());
  const [day, setDay]     = useState(1);
  const [type, setType]   = useState<HolidayType>("Public Holiday");
  const [error, setError] = useState("");

  const maxDay = new Date(new Date().getFullYear(), month + 1, 0).getDate();

  const handleSubmit = () => {
    if (!name.trim()) { setError("Holiday name is required."); return; }
    const safeDay = Math.min(day, maxDay);
    const dateStr = `${MONTHS_SHORT[month]} ${safeDay}`;
    const id = `custom-${Date.now()}`;
    onAdd({ id, date: dateStr, month, day: safeDay, name: name.trim(), type });
    onClose();
  };

  const cfg = TYPE_CONFIG[type];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md rounded-2xl overflow-hidden"
        style={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.08)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "#111827" }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(45,212,191,0.12)" }}>
              <CalendarDays style={{ width: 16, height: 16, color: "#2dd4bf" }} />
            </div>
            <div>
              <p className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>Add Holiday</p>
              <p className="text-slate-500 text-xs mt-0.5">Assign a new holiday to the calendar</p>
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-all"
            style={{ color: "#64748b" }}>
            <X style={{ width: 15, height: 15 }} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-xs mb-1.5 text-slate-400" style={{ fontWeight: 600 }}>Holiday Name *</label>
            <input
              type="text"
              placeholder="e.g. Founders' Day"
              value={name}
              onChange={e => { setName(e.target.value); setError(""); }}
              className="w-full px-4 py-2.5 rounded-xl text-sm text-white outline-none transition-all"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: `1px solid ${error ? "#f87171" : "rgba(255,255,255,0.08)"}`,
                caretColor: "#2dd4bf",
              }}
            />
            {error && <p className="text-xs mt-1" style={{ color: "#f87171" }}>{error}</p>}
          </div>

          {/* Date row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs mb-1.5 text-slate-400" style={{ fontWeight: 600 }}>Month</label>
              <select
                value={month}
                onChange={e => setMonth(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none appearance-none cursor-pointer"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
              >
                {MONTHS.map((m, i) => <option key={m} value={i} style={{ background: "#1e293b" }}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs mb-1.5 text-slate-400" style={{ fontWeight: 600 }}>Day</label>
              <input
                type="number"
                min={1}
                max={maxDay}
                value={day}
                onChange={e => setDay(Math.max(1, Math.min(maxDay, Number(e.target.value))))}
                className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", caretColor: "#2dd4bf" }}
              />
            </div>
          </div>

          {/* Type */}
          <div>
            <label className="block text-xs mb-2 text-slate-400" style={{ fontWeight: 600 }}>Holiday Type</label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(TYPE_CONFIG) as HolidayType[]).map(t => {
                const c = TYPE_CONFIG[t];
                const Icon = c.icon;
                const selected = type === t;
                return (
                  <button key={t} onClick={() => setType(t)}
                    className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl transition-all"
                    style={{
                      background: selected ? `${c.color}18` : "rgba(255,255,255,0.03)",
                      border: `1.5px solid ${selected ? c.color : "rgba(255,255,255,0.07)"}`,
                    }}>
                    <Icon style={{ width: 15, height: 15, color: selected ? c.color : "#475569" }} />
                    <span className="text-xs text-center leading-tight"
                      style={{ color: selected ? c.color : "#64748b", fontWeight: selected ? 700 : 500 }}>
                      {t}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preview */}
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
            style={{ background: `${cfg.color}0d`, border: `1px solid ${cfg.color}25` }}>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: `${cfg.color}18` }}>
              <Gift style={{ width: 16, height: 16, color: cfg.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm truncate" style={{ fontWeight: 600 }}>
                {name.trim() || "Holiday Name"}
              </p>
              <p className="text-slate-500 text-xs">
                {MONTHS_SHORT[month]} {Math.min(day, maxDay)}, {new Date().getFullYear()} · {type}
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs flex-shrink-0"
              style={{ background: `${cfg.color}18`, color: cfg.color, fontWeight: 700 }}>
              Preview
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 flex items-center justify-end gap-3"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)", background: "#111827" }}>
          <button onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm transition-all"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "#94a3b8", fontWeight: 600 }}>
            Cancel
          </button>
          <button onClick={handleSubmit}
            className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm transition-all"
            style={{ background: "#2dd4bf", color: "#000", fontWeight: 700 }}>
            <Check style={{ width: 14, height: 14 }} />
            Assign Holiday
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Main Page ── */
export function HolidayCalendar() {
  const today    = new Date();
  const thisYear = today.getFullYear();

  const [holidays, setHolidays]   = useState<Holiday[]>(INITIAL);
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear]   = useState(thisYear);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast]         = useState<string | null>(null);
  const [filterType, setFilterType] = useState<HolidayType | "All">("All");

  /* Calendar grid */
  const firstDay     = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth  = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells        = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const holidayMap = useMemo(() => {
    const map: Record<number, Holiday> = {};
    holidays.filter(h => h.month === viewMonth).forEach(h => { map[h.day] = h; });
    return map;
  }, [holidays, viewMonth]);

  /* Nav */
  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  /* Add / delete */
  const handleAdd = (h: Holiday) => {
    setHolidays(prev => [...prev, h]);
    showToast(`"${h.name}" added to ${MONTHS_SHORT[h.month]} ${h.day}`);
  };
  const handleDelete = (id: string) => {
    const h = holidays.find(x => x.id === id);
    setHolidays(prev => prev.filter(x => x.id !== id));
    if (h) showToast(`"${h.name}" removed`);
  };
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  /* Filtered list */
  const filtered = useMemo(() =>
    holidays
      .filter(h => filterType === "All" || h.type === filterType)
      .sort((a, b) => a.month !== b.month ? a.month - b.month : a.day - b.day),
    [holidays, filterType]
  );

  /* Stats */
  const pubCount  = holidays.filter(h => h.type === "Public Holiday").length;
  const optCount  = holidays.filter(h => h.type === "Optional").length;
  const compCount = holidays.filter(h => h.type === "Company").length;
  const upcoming  = holidays.filter(h => {
    const hd = new Date(thisYear, h.month, h.day);
    return hd >= today;
  }).length;

  return (
    <div className="px-6 py-6 space-y-6">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-white" style={{ fontSize: 22, fontWeight: 700 }}>Holiday Calendar</h2>
          <p className="text-slate-400 text-sm mt-1">Company holidays and observances for {thisYear}</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all flex-shrink-0"
          style={{ background: "rgba(45,212,191,0.12)", border: "1px solid rgba(45,212,191,0.3)", color: "#2dd4bf", fontWeight: 700, fontSize: 13 }}>
          <Plus style={{ width: 15, height: 15 }} />
          Add Holiday
        </button>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "TOTAL HOLIDAYS",   value: holidays.length, color: "#2dd4bf", icon: CalendarDays },
          { label: "PUBLIC HOLIDAYS",  value: pubCount,        color: "#4ade80", icon: Globe        },
          { label: "OPTIONAL DAYS",    value: optCount,        color: "#c084fc", icon: Star         },
          { label: "UPCOMING",         value: upcoming,        color: "#fbbf24", icon: Gift         },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="relative overflow-hidden rounded-xl p-4"
              style={{ background: "#111827", border: `1px solid ${s.color}28` }}>
              <Icon className="absolute -right-2 -bottom-2 opacity-10" style={{ width: 52, height: 52, color: s.color }} />
              <p className="text-xs tracking-widest mb-2" style={{ color: s.color, fontWeight: 700 }}>{s.label}</p>
              <p className="text-white" style={{ fontSize: 30, fontWeight: 800, lineHeight: 1 }}>{s.value}</p>
            </div>
          );
        })}
      </div>

      {/* ── Main grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Calendar — wider */}
        <div className="lg:col-span-2 rounded-2xl p-5 flex flex-col"
          style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>

          {/* Month nav */}
          <div className="flex items-center justify-between mb-5">
            <button onClick={prevMonth}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-white/10"
              style={{ color: "#64748b", border: "1px solid rgba(255,255,255,0.07)" }}>
              <ChevronLeft style={{ width: 15, height: 15 }} />
            </button>
            <div className="text-center">
              <p className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>{MONTHS[viewMonth]}</p>
              <p className="text-slate-500 text-xs">{viewYear}</p>
            </div>
            <button onClick={nextMonth}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-white/10"
              style={{ color: "#64748b", border: "1px solid rgba(255,255,255,0.07)" }}>
              <ChevronRight style={{ width: 15, height: 15 }} />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 mb-2">
            {DAYS.map(d => (
              <div key={d} className="text-center py-1 text-xs" style={{ color: "#475569", fontWeight: 700 }}>{d}</div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, i) => {
              const isToday = cell === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();
              const holiday = cell ? holidayMap[cell] : undefined;
              const hColor  = holiday ? TYPE_CONFIG[holiday.type].color : null;
              return (
                <div key={i}
                  title={holiday?.name}
                  className="aspect-square flex flex-col items-center justify-center rounded-xl text-xs transition-all relative"
                  style={{
                    background: isToday
                      ? "rgba(45,212,191,0.25)"
                      : holiday
                      ? `${hColor}15`
                      : "transparent",
                    border: isToday
                      ? "1.5px solid rgba(45,212,191,0.6)"
                      : holiday
                      ? `1px solid ${hColor}30`
                      : "1px solid transparent",
                    color: isToday ? "#2dd4bf" : holiday ? hColor! : cell ? "#94a3b8" : "transparent",
                    fontWeight: isToday ? 800 : holiday ? 700 : 400,
                    cursor: cell ? "default" : "default",
                  }}>
                  {cell || ""}
                  {holiday && (
                    <span className="absolute bottom-1 w-1 h-1 rounded-full" style={{ background: hColor! }} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-5 pt-4 space-y-2" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
            <p className="text-slate-500 text-xs mb-2" style={{ fontWeight: 600 }}>LEGEND</p>
            {(Object.keys(TYPE_CONFIG) as HolidayType[]).map(t => {
              const c = TYPE_CONFIG[t];
              const Icon = c.icon;
              return (
                <div key={t} className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0" style={{ background: `${c.color}20` }}>
                    <Icon style={{ width: 9, height: 9, color: c.color }} />
                  </div>
                  <span className="text-slate-400 text-xs">{t}</span>
                  <div className="flex-1 h-px" style={{ background: `${c.color}15` }} />
                  <span className="text-xs" style={{ color: c.color, fontWeight: 700 }}>
                    {holidays.filter(h => h.type === t).length}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Holiday list */}
        <div className="lg:col-span-3 rounded-2xl overflow-hidden flex flex-col"
          style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>

          {/* List header */}
          <div className="px-5 py-4 flex items-center justify-between"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div>
              <h3 className="text-white" style={{ fontWeight: 700, fontSize: 15 }}>All Holidays</h3>
              <p className="text-slate-500 text-xs mt-0.5">{filtered.length} of {holidays.length} shown</p>
            </div>
            {/* Filter pills */}
            <div className="flex items-center gap-1.5">
              {(["All", "Public Holiday", "Optional", "Company"] as const).map(f => {
                const active = filterType === f;
                const color  = f === "All" ? "#2dd4bf" : TYPE_CONFIG[f as HolidayType]?.color ?? "#2dd4bf";
                return (
                  <button key={f} onClick={() => setFilterType(f)}
                    className="px-2.5 py-1 rounded-lg text-xs transition-all"
                    style={{
                      background: active ? `${color}18` : "rgba(255,255,255,0.04)",
                      border: `1px solid ${active ? `${color}40` : "rgba(255,255,255,0.07)"}`,
                      color: active ? color : "#64748b",
                      fontWeight: active ? 700 : 500,
                    }}>
                    {f === "All" ? "All" : f === "Public Holiday" ? "Public" : f}
                  </button>
                );
              })}
            </div>
          </div>

          {/* List rows */}
          <div className="overflow-y-auto flex-1" style={{ maxHeight: 480, scrollbarWidth: "thin", scrollbarColor: "#1e293b transparent" }}>
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.04)" }}>
                  <CalendarDays style={{ width: 26, height: 26, color: "#334155" }} />
                </div>
                <p className="text-slate-500 text-sm">No holidays found</p>
              </div>
            ) : (
              filtered.map((h, idx) => {
                const cfg      = TYPE_CONFIG[h.type];
                const Icon     = cfg.icon;
                const isPast   = new Date(thisYear, h.month, h.day) < today;
                const isThisM  = h.month === viewMonth && viewYear === thisYear;
                return (
                  <div key={h.id}
                    className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-white/[0.02]"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>

                    {/* Index */}
                    <span className="w-5 text-center text-xs flex-shrink-0" style={{ color: "#334155", fontWeight: 700 }}>
                      {idx + 1}
                    </span>

                    {/* Date badge */}
                    <div className="w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0"
                      style={{ background: `${cfg.color}12`, border: `1px solid ${cfg.color}25` }}>
                      <span className="text-xs" style={{ color: cfg.color, fontWeight: 700, lineHeight: 1 }}>
                        {MONTHS_SHORT[h.month]}
                      </span>
                      <span className="text-white" style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.2 }}>
                        {h.day}
                      </span>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-white text-sm" style={{ fontWeight: 600, opacity: isPast ? 0.5 : 1 }}>{h.name}</p>
                        {isThisM && !isPast && (
                          <span className="px-1.5 py-0.5 rounded text-white" style={{ fontSize: 9, background: "#2dd4bf", color: "#000", fontWeight: 800 }}>
                            THIS MONTH
                          </span>
                        )}
                        {isPast && (
                          <span className="text-xs" style={{ color: "#334155", fontWeight: 600 }}>Past</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Icon style={{ width: 11, height: 11, color: cfg.color }} />
                        <span className="text-xs" style={{ color: cfg.color, fontWeight: 600 }}>{h.type}</span>
                        <span className="text-slate-600 text-xs">·</span>
                        <span className="text-slate-500 text-xs">{h.date}, {thisYear}</span>
                      </div>
                    </div>

                    {/* Delete button — visible on hover */}
                    <button
                      onClick={() => handleDelete(h.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                      style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)", color: "#f87171" }}
                      title="Remove holiday">
                      <Trash2 style={{ width: 13, height: 13 }} />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-3 flex items-center justify-between"
            style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: "rgba(255,255,255,0.01)" }}>
            <span className="text-slate-600 text-xs">{pubCount} public · {optCount} optional · {compCount} company</span>
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all"
              style={{ background: "rgba(45,212,191,0.08)", border: "1px solid rgba(45,212,191,0.2)", color: "#2dd4bf", fontWeight: 600 }}>
              <Plus style={{ width: 12, height: 12 }} />
              Add Holiday
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <AddHolidayModal
          onClose={() => setShowModal(false)}
          onAdd={handleAdd}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl"
          style={{ background: "#111827", border: "1px solid rgba(45,212,191,0.3)", animation: "slideUp 0.3s ease" }}>
          <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: "rgba(45,212,191,0.15)" }}>
            <Check style={{ width: 12, height: 12, color: "#2dd4bf", strokeWidth: 3 }} />
          </div>
          <p className="text-white text-sm" style={{ fontWeight: 500 }}>{toast}</p>
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
