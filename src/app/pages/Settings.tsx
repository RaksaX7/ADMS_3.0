import { Settings as SettingsIcon, Bell, Shield, Clock, Users, Database, Mail } from "lucide-react";

const sections = [
  {
    title: "General Settings",
    icon: SettingsIcon,
    color: "#2dd4bf",
    fields: [
      { label: "Company Name", value: "HR ADMS Corp.", type: "text" },
      { label: "Admin Email", value: "admin@hradms.com", type: "text" },
      { label: "Time Zone", value: "UTC+8 (Manila)", type: "select" },
      { label: "Date Format", value: "MM/DD/YYYY", type: "select" },
    ],
  },
  {
    title: "Attendance Settings",
    icon: Clock,
    color: "#fbbf24",
    fields: [
      { label: "Work Start Time", value: "09:00 AM", type: "time" },
      { label: "Work End Time", value: "05:00 PM", type: "time" },
      { label: "Late Threshold", value: "15 minutes", type: "select" },
      { label: "Grace Period", value: "5 minutes", type: "select" },
    ],
  },
  {
    title: "Notification Settings",
    icon: Bell,
    color: "#c084fc",
    toggles: [
      { label: "Email notifications for late arrivals", enabled: true },
      { label: "Daily attendance report email", enabled: true },
      { label: "Leave request notifications", enabled: true },
      { label: "System alerts and updates", enabled: false },
    ],
  },
  {
    title: "Security Settings",
    icon: Shield,
    color: "#f87171",
    toggles: [
      { label: "Two-factor authentication", enabled: true },
      { label: "Session timeout after 30 minutes", enabled: true },
      { label: "Audit all admin actions", enabled: true },
      { label: "IP whitelist enforcement", enabled: false },
    ],
  },
];

function Toggle({ enabled }: { enabled: boolean }) {
  return (
    <div
      className="relative w-10 h-5 rounded-full transition-all cursor-pointer flex-shrink-0"
      style={{ background: enabled ? "rgba(45,212,191,0.6)" : "rgba(255,255,255,0.1)" }}
    >
      <div
        className="absolute top-0.5 w-4 h-4 rounded-full transition-all"
        style={{ left: enabled ? "calc(100% - 18px)" : "2px", background: enabled ? "#2dd4bf" : "#64748b" }}
      />
    </div>
  );
}

export function Settings() {
  return (
    <div className="px-6 py-6 space-y-6">
      <div>
        <h2 className="text-white" style={{ fontSize: 22, fontWeight: 700 }}>Admin Settings</h2>
        <p className="text-slate-400 text-sm mt-1">Configure system preferences and administration options</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <div key={sec.title} className="rounded-xl overflow-hidden"
              style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center gap-3 px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: `${sec.color}18` }}>
                  <Icon style={{ width: 16, height: 16, color: sec.color }} />
                </div>
                <h3 className="text-white" style={{ fontWeight: 700, fontSize: 14 }}>{sec.title}</h3>
              </div>
              <div className="px-5 py-4 space-y-4">
                {sec.fields?.map((f) => (
                  <div key={f.label} className="flex items-center justify-between gap-4">
                    <label className="text-slate-400 text-sm flex-shrink-0">{f.label}</label>
                    <input
                      defaultValue={f.value}
                      className="text-slate-200 text-sm px-3 py-1.5 rounded-lg text-right"
                      style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.08)", outline: "none", minWidth: 0, flex: 1 }}
                    />
                  </div>
                ))}
                {sec.toggles?.map((t) => (
                  <div key={t.label} className="flex items-center justify-between gap-4">
                    <span className="text-slate-400 text-sm">{t.label}</span>
                    <Toggle enabled={t.enabled} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Save button */}
      <div className="flex items-center justify-end gap-3">
        <button className="px-5 py-2.5 rounded-lg text-sm"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "#64748b", fontWeight: 500 }}>
          Reset to Defaults
        </button>
        <button className="px-5 py-2.5 rounded-lg text-sm"
          style={{ background: "rgba(45,212,191,0.15)", border: "1px solid rgba(45,212,191,0.3)", color: "#2dd4bf", fontWeight: 600 }}>
          Save Changes
        </button>
      </div>
    </div>
  );
}
