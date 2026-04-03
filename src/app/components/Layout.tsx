import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router";
import {
  LayoutDashboard,
  QrCode,
  Users,
  ClipboardCheck,
  BarChart3,
  Settings as SettingsIcon,
  ChevronLeft,
  Bell,
  Search,
  FileText,
  Calendar,
  Shield,
  Clock,
  CalendarDays,
} from "lucide-react";

const mainNav = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "QR Session", path: "/qr-session", icon: QrCode },
  { name: "Employees", path: "/employees", icon: Users },
  { name: "Attendance", path: "/attendance", icon: ClipboardCheck },
  { name: "Leave Requests", path: "/leave-requests", icon: FileText },
  { name: "Shift Management", path: "/shift-management", icon: Clock },
  { name: "Holiday Calendar", path: "/holiday-calendar", icon: CalendarDays },
  { name: "Reports", path: "/analytics", icon: BarChart3 },
  { name: "Audit Logs", path: "/audit-logs", icon: Shield },
];

const systemNav = [
  { name: "Settings", path: "/settings", icon: SettingsIcon },
];

export function Layout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const getPageTitle = () => {
    const all = [...mainNav, ...systemNav];
    const match = all.find((n) => isActive(n.path));
    return match?.name || "Dashboard";
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex min-h-screen" style={{ background: "#0d1424" }}>
      {/* ── SIDEBAR ── */}
      <aside
        className="flex flex-col flex-shrink-0 transition-all duration-300"
        style={{
          width: collapsed ? 64 : 240,
          background: "#080c18",
          borderRight: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center gap-3 px-4 py-[18px] flex-shrink-0"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, #0ea5e9 0%, #0d9488 100%)",
            }}
          >
            <LayoutDashboard className="w-[18px] h-[18px] text-white" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-white text-sm leading-tight" style={{ fontWeight: 700 }}>
                Admin Dashboard
              </p>
              <p className="text-slate-500 text-xs leading-tight">Admin Panel</p>
            </div>
          )}
        </div>

        {/* Nav area – scrollable */}
        <div className="flex-1 overflow-y-auto py-5 px-3" style={{ scrollbarWidth: "thin", scrollbarColor: "#1e293b transparent" }}>
          {/* MAIN MENU section */}
          {!collapsed && (
            <p className="text-slate-600 text-[10px] tracking-widest mb-3 px-2" style={{ fontWeight: 600, letterSpacing: "0.12em" }}>
              MAIN MENU
            </p>
          )}
          <nav className="space-y-[3px]">
            {mainNav.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  title={collapsed ? item.name : undefined}
                  className="flex items-center gap-3 px-3 py-[9px] rounded-lg transition-all duration-150 group"
                  style={
                    active
                      ? {
                          background: "rgba(20,184,166,0.10)",
                          color: "#2dd4bf",
                        }
                      : {
                          color: "#64748b",
                        }
                  }
                  onMouseEnter={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
                      (e.currentTarget as HTMLElement).style.color = "#94a3b8";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.background = "transparent";
                      (e.currentTarget as HTMLElement).style.color = "#64748b";
                    }
                  }}
                >
                  <Icon
                    className="flex-shrink-0"
                    style={{ width: 18, height: 18 }}
                  />
                  {!collapsed && (
                    <>
                      <span className="text-sm flex-1 truncate" style={{ fontWeight: active ? 600 : 400 }}>
                        {item.name}
                      </span>
                      {active && (
                        <span
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ background: "#2dd4bf" }}
                        />
                      )}
                    </>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* SYSTEM section */}
          {!collapsed && (
            <p className="text-slate-600 text-[10px] tracking-widest mb-3 px-2 mt-6" style={{ fontWeight: 600, letterSpacing: "0.12em" }}>
              SYSTEM
            </p>
          )}
          {collapsed && <div className="my-3 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }} />}
          <nav className="space-y-[3px]">
            {systemNav.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  title={collapsed ? item.name : undefined}
                  className="flex items-center gap-3 px-3 py-[9px] rounded-lg transition-all duration-150"
                  style={
                    active
                      ? { background: "rgba(20,184,166,0.10)", color: "#2dd4bf" }
                      : { color: "#64748b" }
                  }
                  onMouseEnter={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
                      (e.currentTarget as HTMLElement).style.color = "#94a3b8";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.background = "transparent";
                      (e.currentTarget as HTMLElement).style.color = "#64748b";
                    }
                  }}
                >
                  <Icon className="flex-shrink-0" style={{ width: 18, height: 18 }} />
                  {!collapsed && (
                    <>
                      <span className="text-sm flex-1 truncate" style={{ fontWeight: active ? 600 : 400 }}>
                        {item.name}
                      </span>
                      {active && (
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: "#2dd4bf" }} />
                      )}
                    </>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Collapse button */}
        <div
          className="flex-shrink-0 px-3 py-4"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg w-full transition-all duration-150"
            style={{ color: "#64748b" }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
              (e.currentTarget as HTMLElement).style.color = "#94a3b8";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "transparent";
              (e.currentTarget as HTMLElement).style.color = "#64748b";
            }}
          >
            <ChevronLeft
              className="transition-transform duration-300 flex-shrink-0"
              style={{
                width: 16,
                height: 16,
                transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
              }}
            />
            {!collapsed && <span className="text-sm">Collapse</span>}
          </button>
        </div>
      </aside>

      {/* ── MAIN AREA ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top header */}
        <header
          className="flex items-center justify-between px-6 py-3 flex-shrink-0"
          style={{
            background: "#080c18",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            minHeight: 64,
          }}
        >
          {/* Left: page title + date */}
          <div>
            <h1 className="text-white text-lg" style={{ fontWeight: 700 }}>
              {getPageTitle()}
            </h1>
            <p className="text-slate-500 text-xs">
              {today} — Admin Dashboard Management System
            </p>
          </div>

          {/* Right: Search + Bell + User */}
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative hidden sm:block">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                style={{ width: 14, height: 14 }}
              />
              <input
                type="text"
                placeholder="Search..."
                className="text-slate-300 placeholder-slate-500 pl-9 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-1 transition-all"
                style={{
                  background: "#111827",
                  border: "1px solid rgba(255,255,255,0.08)",
                  width: 200,
                  focusRingColor: "#2dd4bf",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(45,212,191,0.5)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                }}
              />
            </div>

            {/* Bell */}
            <div className="relative">
              <button
                className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
                style={{
                  background: "#111827",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "#64748b",
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#94a3b8"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "#64748b"; }}
              >
                <Bell style={{ width: 16, height: 16 }} />
              </button>
              <span
                className="absolute -top-1 -right-1 w-[18px] h-[18px] rounded-full text-white flex items-center justify-center"
                style={{ background: "#0d9488", fontSize: 10, fontWeight: 700 }}
              >
                3
              </span>
            </div>

            {/* User */}
            <div className="flex items-center gap-2">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center text-white flex-shrink-0"
                style={{
                  background: "linear-gradient(135deg, #0ea5e9 0%, #0d9488 100%)",
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                AD
              </div>
              <div className="hidden md:block">
                <p className="text-white text-xs" style={{ fontWeight: 600, lineHeight: 1.3 }}>
                  Admin
                </p>
                <p className="text-slate-500 text-xs" style={{ lineHeight: 1.3 }}>
                  Dashboard
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}