import { useState, useRef, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router';
import {
  LayoutDashboard, QrCode, Users, CalendarCheck, FileText,
  Clock, Calendar, BarChart3, Shield, Settings,
  Bell, ChevronLeft, ChevronRight, LogOut,
} from 'lucide-react';
import { authApi, getAuthUser } from '../api/apiClient';
import { GlobalSearch } from './GlobalSearch';

// ─── Design Tokens ──────────────────────────────────────────────────
const C = {
  appBg:     '#0d1424',
  sidebar:   '#080c18',
  border:    'rgba(255,255,255,0.06)',
  activeHov: 'rgba(20,184,166,0.10)',
  cyan:      '#2dd4bf',
  textMuted: '#64748b',
  textBody:  '#94a3b8',
  textHead:  '#f1f5f9',
  card:      '#111827',
};

// ─── Nav Items ──────────────────────────────────────────────────────
const MAIN_NAV = [
  { label: 'Dashboard',             icon: LayoutDashboard, to: '/admin/dashboard' },
  { label: 'QR Session',            icon: QrCode,          to: '/admin/qr-session' },
  { label: 'Employees',             icon: Users,           to: '/admin/employees' },
  { label: 'Attendance',            icon: CalendarCheck,   to: '/admin/attendance' },
  { label: 'Leave Request Reports', icon: FileText,        to: '/admin/leave-requests' },
  { label: 'Holiday Calendar',      icon: Calendar,        to: '/admin/holidays' },
  { label: 'Reports',               icon: BarChart3,       to: '/admin/reports' },
  { label: 'Audit Logs',            icon: Shield,          to: '/admin/audit-logs' },
];

const SYSTEM_NAV = [
  { label: 'Settings', icon: Settings, to: '/admin/settings' },
];

// ─── Sidebar Nav Item ────────────────────────────────────────────────
function NavItem({ item, collapsed }: { item: typeof MAIN_NAV[0]; collapsed: boolean }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.to === '/admin/dashboard'}
      className="flex items-center gap-3 px-3 py-[9px] rounded-lg transition-all duration-150 group relative"
      style={({ isActive }) => isActive
        ? { background: 'rgba(20,184,166,0.10)', color: '#2dd4bf' }
        : { color: '#64748b' }
      }
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement;
        if (!el.classList.contains('active')) {
          el.style.background = 'rgba(255,255,255,0.04)';
          el.style.color = '#94a3b8';
        }
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        if (!el.classList.contains('active')) {
          el.style.background = 'transparent';
          el.style.color = '#64748b';
        }
      }}
    >
      {({ isActive }) => (
        <>
          <Icon
            className="shrink-0"
            style={{ width: 18, height: 18, color: isActive ? '#2dd4bf' : undefined }}
          />
          {!collapsed && (
            <>
              <span className="text-sm flex-1 truncate" style={{ fontWeight: isActive ? 600 : 400 }}>
                {item.label}
              </span>
              {isActive && (
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: '#2dd4bf' }}
                />
              )}
            </>
          )}
          {/* Tooltip when collapsed */}
          {collapsed && (
            <span
              className="absolute left-full ml-2 px-2 py-1 rounded text-[12px] font-medium text-white whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-50"
              style={{ background: '#1e2a3a' }}
            >
              {item.label}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

// ─── Topbar ─────────────────────────────────────────────────────────
function Topbar({ sidebarW }: { sidebarW: number }) {
  const navigate = useNavigate();
  const user = getAuthUser();
  
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) setShowNotifs(false);
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) setShowProfile(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    authApi.logout();
    navigate('/login');
  };

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <header
      className="fixed top-0 right-0 z-30 flex items-center justify-between px-6"
      style={{
        left: sidebarW,
        height: 72,
        background: C.appBg,
        borderBottom: `1px solid ${C.border}`,
        transition: 'left 0.2s ease',
      }}
    >
      {/* Title area — reads from location */}
      <div>
        <PageTitle />
        <p className="text-[12px]" style={{ color: C.textMuted }}>
          {dateStr} — Admin Dashboard Management System
        </p>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <GlobalSearch />

        {/* Bell */}
        <div className="relative cursor-pointer" ref={notifRef}>
          <div
            onClick={() => setShowNotifs(!showNotifs)}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:bg-white/5 active:scale-95"
            style={{ background: showNotifs ? 'rgba(255,255,255,0.08)' : C.card, border: `1px solid ${C.border}` }}
          >
            <Bell className="w-[18px] h-[18px]" style={{ color: showNotifs ? C.cyan : C.textBody }} strokeWidth={1.8} />
          </div>
          <span
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-lg shadow-teal-500/20"
            style={{ background: '#0d9488' }}
          >
            3
          </span>
          
          {/* Notifications Dropdown */}
          {showNotifs && (
            <div className="absolute right-0 mt-3 w-80 rounded-2xl shadow-2xl overflow-hidden origin-top-right animate-in fade-in slide-in-from-top-4" 
                 style={{ background: '#0a101f', border: `1px solid ${C.border}` }}>
              <div className="p-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${C.border}` }}>
                <span className="font-bold text-white">Notifications</span>
                <span className="text-[11px] text-cyan-400 cursor-pointer hover:underline">Mark all as read</span>
              </div>
              <div className="max-h-80 overflow-y-auto">
                <div className="p-4 hover:bg-white/5 cursor-pointer flex gap-4 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 shrink-0"><Shield className="w-4 h-4"/></div>
                  <div>
                    <p className="text-[13px] text-white font-medium">Security Alert: Multiple failed logins</p>
                    <p className="text-[11px] text-slate-400 mt-1">10 minutes ago</p>
                  </div>
                </div>
                <div className="p-4 hover:bg-white/5 cursor-pointer flex gap-4 transition-colors" style={{ borderTop: `1px solid ${C.border}` }}>
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0"><Users className="w-4 h-4"/></div>
                  <div>
                    <p className="text-[13px] text-white font-medium">New Employee Onboarded</p>
                    <p className="text-[11px] text-slate-400 mt-1">1 hour ago</p>
                  </div>
                </div>
                <div className="p-4 hover:bg-white/5 cursor-pointer flex gap-4 transition-colors" style={{ borderTop: `1px solid ${C.border}` }}>
                  <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 shrink-0"><Calendar className="w-4 h-4"/></div>
                  <div>
                    <p className="text-[13px] text-white font-medium">Leave Request pending approval</p>
                    <p className="text-[11px] text-slate-400 mt-1">2 hours ago</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User chip */}
        <div className="relative" ref={profileRef}>
          <div 
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2.5 cursor-pointer p-1.5 pr-3 rounded-xl transition-all hover:bg-white/5 active:scale-95" 
            style={{ background: showProfile ? 'rgba(255,255,255,0.05)' : 'transparent' }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-[14px] font-bold text-white shadow-lg"
              style={{ background: 'linear-gradient(135deg, #0ea5e9 0%, #0d9488 100%)' }}
            >
              AD
            </div>
            <div className="hidden md:block text-left">
              <div className="text-[14px] font-semibold tracking-tight" style={{ color: C.textHead }}>
                {user?.first_name || 'Admin'}
              </div>
              <div className="text-[11px] tracking-wide" style={{ color: C.textMuted }}>Dashboard</div>
            </div>
          </div>

          {/* Profile Dropdown */}
          {showProfile && (
            <div className="absolute right-0 mt-3 w-56 rounded-2xl shadow-2xl overflow-hidden origin-top-right animate-in fade-in slide-in-from-top-4" 
                 style={{ background: '#0a101f', border: `1px solid ${C.border}` }}>
              <div className="p-4" style={{ borderBottom: `1px solid ${C.border}` }}>
                <p className="text-white font-semibold">{user?.first_name || 'System Admin'}</p>
                <p className="text-[12px] text-slate-400">{user?.email || 'admin@company.com'}</p>
              </div>
              <div className="p-1.5">
                <button onClick={() => { setShowProfile(false); navigate('/admin/settings'); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-colors hover:bg-white/5 text-slate-300 hover:text-white">
                  <Settings className="w-4 h-4"/> Account Settings
                </button>
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-colors hover:bg-red-500/10 text-red-400 hover:text-red-300">
                  <LogOut className="w-4 h-4"/> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
        
        {/* Dedicated Logout Icon (as seen in user image) */}
        <button 
          onClick={handleLogout}
          className="w-10 h-10 flex items-center justify-center rounded-xl transition-all hover:bg-red-500/10 group ml-1"
          title="Logout"
        >
          <LogOut className="w-[18px] h-[18px] text-slate-400 group-hover:text-red-400 transition-colors" />
        </button>
      </div>
    </header>
  );
}

// ─── Dynamic page title ──────────────────────────────────────────────
function PageTitle() {
  const path = window.location.pathname;
  const titles: Record<string, string> = {
    '/admin/dashboard':               'Dashboard',
    '/admin/qr-session':             'QR Session',
    '/admin/employees':               'Employees',
    '/admin/attendance':              'Attendance',
    '/admin/leave-requests':          'Leave Request Reports',
    '/admin/holidays':               'Holiday Calendar',
    '/admin/reports':                'Reports',
    '/admin/audit-logs':             'Audit Logs',
    '/admin/settings':               'Settings',
  };
  return (
    <h1 className="text-[20px] font-bold" style={{ color: C.textHead }}>
      {titles[path] ?? 'Dashboard'}
    </h1>
  );
}

// ─── Layout Shell ────────────────────────────────────────────────────
export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const W = collapsed ? 64 : 264;

  return (
    <div className="min-h-screen flex" style={{ background: C.appBg }}>
      {/* ── Sidebar ── */}
      <aside
        className="fixed top-0 left-0 bottom-0 z-40 flex flex-col"
        style={{
          width: W,
          background: C.sidebar,
          borderRight: `1px solid ${C.border}`,
          transition: 'width 0.2s ease',
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center gap-3 px-4 py-5"
          style={{ borderBottom: `1px solid ${C.border}`, height: 72 }}
        >
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg, #0ea5e9 0%, #0d9488 100%)' }}
          >
            <LayoutDashboard className="w-[18px] h-[18px] text-white" />
          </div>
          {!collapsed && (
            <div>
              <div className="text-[14px] font-bold" style={{ color: C.textHead }}>Admin Dashboard</div>
              <div className="text-[11px]" style={{ color: C.textMuted }}>Admin Panel</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <div className="flex-1 overflow-y-auto py-4 space-y-0.5 px-2">
          {!collapsed && (
            <p className="text-[10px] font-bold uppercase tracking-widest px-2 mb-2" style={{ color: C.textMuted }}>
              Main Menu
            </p>
          )}
          {MAIN_NAV.map(item => <NavItem key={item.to} item={item} collapsed={collapsed} />)}

          <div className="pt-4">
            {!collapsed && (
              <p className="text-[10px] font-bold uppercase tracking-widest px-2 mb-2" style={{ color: C.textMuted }}>
                System
              </p>
            )}
            {SYSTEM_NAV.map(item => <NavItem key={item.to} item={item} collapsed={collapsed} />)}
          </div>
        </div>

        {/* Collapse button */}
        <button
          onClick={() => setCollapsed(c => !c)}
          className="flex items-center gap-2 px-4 py-4 text-[13px] transition-colors hover:text-white"
          style={{ color: C.textMuted, borderTop: `1px solid ${C.border}` }}
        >
          {collapsed
            ? <ChevronRight className="w-4 h-4" strokeWidth={2} />
            : <><ChevronLeft className="w-4 h-4" strokeWidth={2} /><span>Collapse</span></>
          }
        </button>
      </aside>

      {/* ── Main ── */}
      <Topbar sidebarW={W} />
      <main
        className="flex-1 pt-[72px]"
        style={{ marginLeft: W, transition: 'margin-left 0.2s ease' }}
      >
        <div className="p-6 min-h-screen" style={{ background: C.appBg }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
