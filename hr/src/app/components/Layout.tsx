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
} from 'lucide-react';
import { authApi, getAuthUser } from '../api/apiClient';

const navMain = [
  { path: '/hr/dashboard',      label: 'Dashboard',             icon: LayoutDashboard, end: true },
  { path: '/hr/employees',      label: 'Employees',             icon: Users },
  { path: '/hr/attendance',     label: 'Attendance',            icon: Clock },
  { path: '/hr/leave-requests', label: 'Leave Request Reports', icon: FileText },
  { path: '/hr/holidays',       label: 'Holiday Calendar',      icon: CalendarDays },
  { path: '/hr/reports',        label: 'Reports',               icon: BarChart3 },
  { path: '/hr/audit-logs',     label: 'Audit Logs',            icon: ShieldCheck },
];

function getDynamicDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

export function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const location = useLocation();

  const authUser = getAuthUser();
  const displayName = authUser
    ? (authUser.first_name
        ? `${authUser.first_name}${authUser.last_name ? ' ' + authUser.last_name : ''}`
        : authUser.username)
    : 'Admin';
  const initials = displayName.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2);

  const currentPage =
    navMain.find(item =>
      item.end ? location.pathname === item.path : location.pathname.startsWith(item.path)
    ) ?? { label: 'Settings' };

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ fontFamily: "'Inter', sans-serif", background: '#050c1e' }}
    >
      {/* Mobile Menu Toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg text-slate-400 bg-[#060f20] border border-[#0f2a45]"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      {/* ─── Sidebar ─── */}
      <aside
        className={`fixed lg:relative flex flex-col shrink-0 transition-all duration-300 z-40 ${
          collapsed ? '-translate-x-full lg:translate-x-0' : 'translate-x-0'
        }`}
        style={{
          width: collapsed ? 64 : 240,
          background: '#060f20',
          borderRight: '1px solid #0f2a45',
          height: '100vh'
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center gap-3 px-6 py-5 shrink-0"
          style={{ borderBottom: '1px solid rgba(15, 42, 69, 0.5)' }}
        >
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)' }}>
            <Building2 className="w-4 h-4 text-white" strokeWidth={2} />
          </div>
          {!collapsed && (
            <div>
              <div className="text-white text-[15px] font-bold tracking-wide leading-tight">HR ADMS</div>
              <div className="text-[12px]" style={{ color: '#4a7aa0' }}>Admin Panel</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-1">
          {!collapsed && (
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] px-3 mb-2" style={{ color: '#4a7aa0' }}>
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
                  `flex items-center gap-3 px-3 py-[9px] rounded-xl transition-all text-[14px] font-medium ${
                    isActive
                      ? 'text-[#0dc4e0]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                  }`
                }
                style={({ isActive }) => isActive ? {
                  background: 'rgba(13,196,224,0.1)',
                  border: '1px solid rgba(13,196,224,0.15)',
                } : {
                  border: '1px solid transparent',
                }}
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

          {/* Settings divider */}
          <div className="pt-4 mt-2" style={{ borderTop: '1px solid rgba(15, 42, 69, 0.5)' }}>
            {!collapsed && (
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] px-3 mb-2" style={{ color: '#4a7aa0' }}>
                System
              </p>
            )}
            <NavLink
              to="/hr/settings"
              title={collapsed ? 'Settings' : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-[9px] rounded-xl transition-all text-[14px] font-medium ${
                  isActive
                    ? 'text-[#0dc4e0]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                }`
              }
              style={({ isActive }) => isActive ? {
                background: 'rgba(13,196,224,0.1)',
                border: '1px solid rgba(13,196,224,0.15)',
              } : {
                border: '1px solid transparent',
              }}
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
          {/* PDF Export link */}
          <NavLink
            to="/pdf-export"
            title={collapsed ? 'Export PDF' : undefined}
            className="flex items-center gap-3 px-3 py-2 rounded-xl transition-all text-[13px] font-medium text-slate-400 hover:text-slate-200 mb-2"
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
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                <span className="text-xs">Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* ─── Main area ─── */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        {/* Header */}
        <header
          className="flex items-center justify-between px-4 lg:px-8 py-3 lg:py-4 shrink-0"
          style={{ background: '#060f20', borderBottom: '1px solid rgba(15, 42, 69, 0.5)' }}
        >
          <div>
            <h1 className="text-white text-xl lg:text-[22px] font-bold tracking-tight">{currentPage.label}</h1>
            <p className="text-[12px] lg:text-[14px] mt-0.5" style={{ color: '#4a7aa0' }}>
              {getDynamicDate()} — HR Administration System
            </p>
          </div>

          <div className="flex items-center gap-2 lg:gap-4">
            <div className="relative hidden lg:block">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px]"
                style={{ color: '#4a7aa0' }}
              />
              <input
                type="text"
                placeholder="Search..."
                className="text-[14px] rounded-[12px] pl-[38px] pr-4 focus:outline-none transition-all"
                style={{
                  background: '#0a1628',
                  border: '1px solid rgba(15, 42, 69, 0.8)',
                  color: '#cbd5e1',
                  width: 200,
                  height: 36,
                }}
                onFocus={e => (e.currentTarget.style.borderColor = 'rgba(13,196,224,0.5)')}
                onBlur={e => (e.currentTarget.style.borderColor = 'rgba(15, 42, 69, 0.8)')}
              />
            </div>

            {/* Bell */}
            <button
              className="relative rounded-[12px] text-slate-400 hover:text-slate-200 transition-colors flex items-center justify-center shrink-0"
              style={{ background: '#0a1628', border: '1px solid rgba(15, 42, 69, 0.8)', width: 36, height: 36 }}
            >
              <Bell className="w-[18px] h-[18px]" strokeWidth={1.5} />
              <span
                className="absolute top-[8px] right-[8px] w-[7px] h-[7px] rounded-full"
                style={{ background: '#0dc4e0', border: '1.5px solid #0a1628' }}
              />
            </button>

            {/* User dropdown */}
            <div className="relative ml-1">
              <button
                onClick={() => setUserOpen(o => !o)}
                className="flex items-center gap-2 lg:gap-2.5 rounded-[12px] px-2 lg:px-3 text-slate-200 transition-all font-medium"
                style={{ background: '#0a1628', border: '1px solid rgba(15, 42, 69, 0.8)', height: 36 }}
              >
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-[#0dc4e0] shrink-0"
                  style={{ background: 'rgba(13,196,224,0.1)', border: '1px solid rgba(13,196,224,0.2)' }}
                >
                  {initials || <User className="w-[13px] h-[13px]" strokeWidth={2} />}
                </div>
                <span className="text-[13px] hidden sm:inline">{displayName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userOpen && (
                <div
                  className="absolute right-0 top-full mt-1 w-64 rounded-xl shadow-2xl z-50 overflow-hidden"
                  style={{ background: '#0a1628', border: '1px solid #0f2a45' }}
                >
                  <div className="px-5 py-4" style={{ background: 'linear-gradient(180deg, rgba(13,196,224,0.05) 0%, transparent 100%)', borderBottom: '1px solid #0f2a45' }}>
                    <p className="text-white text-[15px] font-semibold tracking-tight">{displayName}</p>
                    <p className="text-[12px] mt-0.5 text-[#0dc4e0] font-medium tracking-wide uppercase">{authUser?.employee_role?.replace('_', ' ') || 'Staff Administrator'}</p>
                    
                    <div className="mt-4 space-y-2.5 text-[13px]">
                      <div className="flex justify-between items-center">
                        <span style={{ color: '#4a7aa0' }}>Department</span>
                        <span className="text-slate-200 font-medium">{authUser?.department || 'Management'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span style={{ color: '#4a7aa0' }}>Shift</span>
                        <span className="text-slate-200 font-medium">{authUser?.shift || 'General'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span style={{ color: '#4a7aa0' }}>Phone</span>
                        <span className="text-slate-200 font-medium">{authUser?.phone || 'N/A'}</span>
                      </div>
                    </div>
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
        <main className="flex-1 overflow-y-auto px-6 py-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Close user dropdown on outside click */}
      {userOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setUserOpen(false)} />
      )}
    </div>
  );
}