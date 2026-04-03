import { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router';
import {
  LayoutDashboard, Users, CalendarCheck, QrCode,
  CheckSquare, BarChart3, Clock, CalendarDays,
  Search, Bell, ChevronLeft, ChevronRight, LogOut,
} from 'lucide-react';
import { authApi, getAuthUser } from '../api/apiClient';

// ─── Design Tokens ─────────────────────────────────────────────────────
const C = {
  appBg:     '#0B1120',  // Dark Navy
  sidebar:   '#0B1120',
  border:    '#1E293B',  // Subtle slate border
  cyan:      '#00C9A7',  // Primary Teal Accent
  textMuted: '#94A3B8',  // Slate Grey
  textBody:  '#CBD5E1',
  textHead:  '#FFFFFF',
  card:      '#0F1929',  // Navy Card BG
};

// ─── Manager Nav Items ───────────────────────────────────────────────
const MAIN_NAV = [
  { label: 'Dashboard',             icon: LayoutDashboard, to: '/manager/dashboard' },
  { label: 'Team Overview',         icon: Users,           to: '/manager/team' },
  { label: 'Attendance',            icon: CalendarCheck,   to: '/manager/attendance' },
  { label: 'QR Attendance Monitor', icon: QrCode,          to: '/manager/qr-monitor' },
  { label: 'Shift Management',      icon: Clock,           to: '/manager/shifts' },
  { label: 'Calendar',              icon: CalendarDays,      to: '/manager/calendar' },
  { label: 'Approvals',             icon: CheckSquare,     to: '/manager/approvals' },
  { label: 'Reports',               icon: BarChart3,       to: '/manager/reports' },
];

// ─── Sidebar Nav Item ────────────────────────────────────────────────
function NavItem({ item, collapsed }: { item: typeof MAIN_NAV[0]; collapsed: boolean }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.to === '/manager/dashboard'}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group relative ${
          isActive
            ? 'text-white bg-[#00C9A7]/10'
            : 'text-[#94A3B8] hover:text-white hover:bg-white/[0.04]'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={`shrink-0 ${collapsed ? 'w-5 h-5' : 'w-[18px] h-[18px]'}`}
            style={{ color: isActive ? C.cyan : undefined }}
            strokeWidth={1.8}
          />
          {!collapsed && (
            <span className="text-[14px] font-medium truncate">{item.label}</span>
          )}
          {isActive && !collapsed && (
            <span
              className="ml-auto w-1.5 h-1.5 rounded-full shrink-0"
              style={{ background: C.cyan }}
            />
          )}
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

// ─── Dynamic Page Title ──────────────────────────────────────────────
function PageTitle() {
  const location = useLocation();
  const titles: Record<string, string> = {
    '/manager/dashboard':  'Dashboard',
    '/manager/team':       'Team Overview',
    '/manager/attendance': 'Attendance',
    '/manager/qr-monitor': 'QR Attendance Monitor',
    '/manager/shifts':     'Shift Management',
    '/manager/calendar':   'Calendar',
    '/manager/approvals':  'Approvals',
    '/manager/reports':    'Reports',
  };
  return (
    <h1 className="text-[20px] font-bold" style={{ color: C.textHead }}>
      {titles[location.pathname] ?? 'Manager Dashboard'}
    </h1>
  );
}

// ─── Topbar ──────────────────────────────────────────────────────────
function Topbar({ sidebarW }: { sidebarW: number }) {
  const navigate = useNavigate();
  const user = getAuthUser();

  const handleLogout = () => {
    authApi.logout();
    navigate('/login');
  };

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  const initials = [user?.first_name?.[0], user?.last_name?.[0]]
    .filter(Boolean).join('').toUpperCase() || 'MG';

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
      <div>
        <PageTitle />
        <p className="text-[12px]" style={{ color: C.textMuted }}>
          {dateStr} — Manager Dashboard
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div
          className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl text-[13px]"
          style={{ background: C.card, border: `1px solid ${C.border}`, color: C.textBody, width: 200 }}
        >
          <Search className="w-4 h-4 shrink-0" strokeWidth={1.8} />
          <span>Search...</span>
        </div>

        {/* Bell */}
        <div className="relative cursor-pointer">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: C.card, border: `1px solid ${C.border}` }}
          >
            <Bell className="w-[18px] h-[18px]" style={{ color: C.textBody }} strokeWidth={1.8} />
          </div>
          <span
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
            style={{ background: '#0dc4c4' }}
          >
            2
          </span>
        </div>

        {/* User chip */}
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={handleLogout} title="Logout">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[14px] font-bold"
            style={{ background: 'rgba(13,196,196,0.2)', color: '#0dc4c4', border: '1.5px solid #0dc4c4' }}
          >
            {initials}
          </div>
          <div className="hidden md:block">
            <div className="text-[14px] font-semibold" style={{ color: C.textHead }}>
              {user?.first_name || 'Manager'}
            </div>
            <div className="text-[11px]" style={{ color: C.textMuted }}>Manager</div>
          </div>
          <LogOut className="w-4 h-4 ml-1 hidden md:block" style={{ color: C.textMuted }} />
        </div>
      </div>
    </header>
  );
}

// ─── Layout Shell ─────────────────────────────────────────────────────
export function ManagerLayout() {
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
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'rgba(13,196,196,0.15)' }}
          >
            <Users className="w-5 h-5" style={{ color: C.cyan }} strokeWidth={1.8} />
          </div>
          {!collapsed && (
            <div>
              <div className="text-[14px] font-bold" style={{ color: C.textHead }}>Manager Portal</div>
              <div className="text-[11px]" style={{ color: C.textMuted }}>Team Management</div>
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
