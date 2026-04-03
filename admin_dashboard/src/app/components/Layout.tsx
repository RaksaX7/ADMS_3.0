import { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router';
import {
  LayoutDashboard,
  Users,
  Clock,
  FileText,
  Calendar,
  CalendarDays,
  BarChart3,
  ShieldCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  Bell,
  User,
  Search,
  LogOut,
  ChevronDown,
  Building2,
  FileDown,
  QrCode,
} from 'lucide-react';
import { authApi, getAuthUser } from '../api/apiClient';

const navMain = [
  { path: '/',               label: 'Dashboard',       icon: LayoutDashboard, end: true },
  { path: '/qr-session',    label: 'QR Session',       icon: QrCode },
  { path: '/employees',     label: 'Employees',        icon: Users },
  { path: '/attendance',    label: 'Attendance',       icon: Clock },
  { path: '/leave-requests',label: 'Leave Requests',   icon: FileText },
  { path: '/shifts',        label: 'Shift Management', icon: Calendar },
  { path: '/holidays',      label: 'Holiday Calendar', icon: CalendarDays },
  { path: '/reports',       label: 'Reports',          icon: BarChart3 },
  { path: '/audit-logs',    label: 'Audit Logs',       icon: ShieldCheck },
];

function getDynamicDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

export function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [userOpen, setUserOpen]   = useState(false);
  const location = useLocation();

  const authUser    = getAuthUser();
  const displayName = authUser
    ? (authUser.first_name
        ? `${authUser.first_name}${authUser.last_name ? ' ' + authUser.last_name : ''}`
        : authUser.username)
    : 'HR Admin';
  const initials = displayName.split(' ').map((p: string) => p[0]).join('').toUpperCase().slice(0, 2);

  const currentPage =
    navMain.find(item =>
      item.end ? location.pathname === item.path : location.pathname.startsWith(item.path)
    ) ?? { label: 'Settings' };

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ fontFamily: "'Inter', sans-serif", background: '#050c1e' }}
    >
      {/* ─── Sidebar ─── */}
      <aside
        className="flex flex-col shrink-0 transition-all duration-300"
        style={{
          width: collapsed ? 64 : 240,
          background: '#060f20',
          borderRight: '1px solid #0f2a45',
          height: '100vh',
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center gap-3 px-4 py-5 shrink-0"
          style={{ borderBottom: '1px solid #0f2a45' }}
        >
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)' }}>
            <Building2 className="w-4 h-4 text-white" strokeWidth={2} />
          </div>
          {!collapsed && (
            <div>
              <div className="text-white text-sm font-bold tracking-wide">HR ADMS</div>
              <div className="text-xs" style={{ color: '#3a6080' }}>Admin Panel</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
          {!collapsed && (
            <p className="text-xs font-semibold uppercase tracking-wider px-3 mb-2" style={{ color: '#2a5070' }}>
              Main Menu
            </p>
          )}
          {navMain.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                    isActive
                      ? 'text-cyan-400'
                      : 'text-slate-500 hover:text-slate-200'
                  }`
                }
                style={({ isActive }) =>
                  isActive
                    ? { background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.25)' }
                    : { border: '1px solid transparent' }
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-cyan-400' : ''}`} strokeWidth={1.5} />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                    {isActive && !collapsed && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}

          {/* System / Settings */}
          <div className="pt-4 mt-2" style={{ borderTop: '1px solid #0f2a45' }}>
            {!collapsed && (
              <p className="text-xs font-semibold uppercase tracking-wider px-3 mb-2" style={{ color: '#2a5070' }}>
                System
              </p>
            )}
            <NavLink
              to="/settings"
              title={collapsed ? 'Settings' : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                  isActive ? 'text-cyan-400' : 'text-slate-500 hover:text-slate-200'
                }`
              }
              style={({ isActive }) =>
                isActive
                  ? { background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.25)' }
                  : { border: '1px solid transparent' }
              }
            >
              {({ isActive }) => (
                <>
                  <Settings className={`w-5 h-5 shrink-0 ${isActive ? 'text-cyan-400' : ''}`} strokeWidth={1.5} />
                  {!collapsed && <span>Settings</span>}
                </>
              )}
            </NavLink>
          </div>
        </nav>

        {/* Collapse toggle */}
        <div className="p-3 shrink-0" style={{ borderTop: '1px solid #0f2a45' }}>
          <NavLink
            to="/pdf-export"
            title={collapsed ? 'Export PDF' : undefined}
            className="flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-sm font-medium text-slate-500 hover:text-slate-200 mb-1"
            style={{ border: '1px solid transparent' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(34,211,238,0.06)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <FileDown className="w-4 h-4 shrink-0 text-cyan-500/60" strokeWidth={1.5} />
            {!collapsed && <span className="truncate text-xs">Export Pages as PDF</span>}
          </NavLink>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 p-2 rounded-lg text-slate-500 hover:text-slate-200 transition-colors"
            style={{ background: 'transparent' }}
            onMouseEnter={e => (e.currentTarget.style.background = '#0d1f3a')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span className="text-xs">Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* ─── Main area ─── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header
          className="flex items-center justify-between px-6 py-3 shrink-0"
          style={{ background: '#060f20', borderBottom: '1px solid #0f2a45' }}
        >
          <div>
            <h1 className="text-white text-base font-semibold">{currentPage.label}</h1>
            <p className="text-xs" style={{ color: '#3a6080' }}>
              {getDynamicDate()} — HR Administration System
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
                style={{ color: '#3a6080' }}
              />
              <input
                type="text"
                placeholder="Search..."
                className="text-sm rounded-lg pl-8 pr-4 py-2 focus:outline-none transition-all"
                style={{
                  background: '#0a1628',
                  border: '1px solid #0f2a45',
                  color: '#cbd5e1',
                  width: 200,
                }}
                onFocus={e => (e.currentTarget.style.borderColor = 'rgba(6,182,212,0.5)')}
                onBlur={e  => (e.currentTarget.style.borderColor = '#0f2a45')}
              />
            </div>

            {/* Bell */}
            <button
              className="relative p-2 rounded-lg text-slate-500 hover:text-slate-200 transition-colors"
              style={{ background: '#0a1628', border: '1px solid #0f2a45' }}
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: '#22d3ee' }} />
            </button>

            {/* User */}
            <div className="relative">
              <button
                onClick={() => setUserOpen(o => !o)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-slate-300 transition-all"
                style={{ background: '#0a1628', border: '1px solid #0f2a45' }}
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-cyan-400 text-xs font-bold"
                  style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.3)' }}
                >
                  {initials || <User className="w-3.5 h-3.5" />}
                </div>
                <span className="text-sm">{displayName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {userOpen && (
                <div
                  className="absolute right-0 top-full mt-1 w-44 rounded-lg shadow-2xl z-50 overflow-hidden"
                  style={{ background: '#0a1628', border: '1px solid #0f2a45' }}
                >
                  <div className="px-4 py-3" style={{ borderBottom: '1px solid #0f2a45' }}>
                    <p className="text-white text-sm font-semibold">{displayName}</p>
                    <p className="text-xs mt-0.5" style={{ color: '#3a6080' }}>
                      {authUser?.email || 'Staff Administrator'}
                    </p>
                  </div>
                  {[
                    { icon: User, label: 'My Profile' },
                    { icon: Settings, label: 'Preferences' },
                  ].map(({ icon: Ico, label }) => (
                    <button
                      key={label}
                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-slate-300 hover:text-white transition-colors text-left"
                      style={{ background: 'transparent' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#0d1f3a')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <Ico className="w-4 h-4" />
                      {label}
                    </button>
                  ))}
                  <div style={{ borderTop: '1px solid #0f2a45' }} />
                  <button
                    className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-400 hover:text-red-300 transition-colors text-left"
                    style={{ background: 'transparent' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#0d1f3a')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    onClick={() => authApi.logout()}
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>

      {userOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setUserOpen(false)} />
      )}
    </div>
  );
}