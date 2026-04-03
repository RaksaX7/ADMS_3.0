import { createBrowserRouter, Navigate } from 'react-router';
import { useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Unauthorized } from './pages/Unauthorized';
import { Login } from './pages/Login';

// ─── HR Pages ────────────────────────────────────────────────────────
import { Layout as HRLayout }      from './components/Layout';
import { Dashboard as HRDashboard } from './pages/Dashboard';
import { Employees }       from './pages/Employees';
import { Attendance }      from './pages/Attendance';
import { LeaveRequests }   from './pages/LeaveRequests';
import { ShiftManagement } from './pages/ShiftManagement';
import { HolidayCalendar } from './pages/HolidayCalendar';
import { Reports }         from './pages/Reports';
import { AuditLogs }       from './pages/AuditLogs';
import { Settings }        from './pages/Settings';
import { PDFExport }       from './pages/PDFExport';

// ─── Admin Pages ───────────────────────────────────────────────────
import { AdminLayout }            from './components/AdminLayout';
import { AdminDashboard }         from './pages/AdminDashboard';
import { QRSession }              from './pages/AdminDashboard/QRSession';

// ─── Manager Pages ────────────────────────────────────────────────
import { ManagerLayout }          from './components/ManagerLayout';
import { ManagerDashboard }       from './pages/ManagerDashboard/index';
import {
  TeamOverview,
  ManagerAttendance,
  QRAttendanceMonitor,
  ManagerReports,
} from './pages/ManagerDashboard/SubPages';
import { ManagerApprovals }       from './pages/ManagerDashboard/ManagerApprovals';
import { ManagerShiftManagement } from './pages/ManagerDashboard/ManagerShiftManagement';
import { ManagerCalendar }        from './pages/ManagerDashboard/ManagerCalendar';

// ─── Employee Pages ────────────────────────────────────────────────
import { EmployeeDashboard }      from './pages/EmployeeDashboard';
import { EmployeeCalendar }       from './pages/EmployeeDashboard/EmployeeCalendar';
import { EmployeeOvertime }       from './pages/EmployeeDashboard/EmployeeOvertime';
import { EmployeeScan }           from './pages/EmployeeDashboard/EmployeeScan';
import { EmployeeLogs }           from './pages/EmployeeDashboard/EmployeeLogs';
import { EmployeeLeave }          from './pages/EmployeeDashboard/EmployeeLeave';
import { EmployeeProfile }        from './pages/EmployeeDashboard/EmployeeProfile';

// ─── Root redirect ─────────────────────────────────────────────────
const RootRedirect = () => {
  const { user, token, isLoading } = useAuth();
  if (isLoading) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
      Loading...
    </div>
  );
  if (!token || !user) return <Navigate to="/login" replace />;
  const role = user.role?.toUpperCase();
  switch (role) {
    case 'ADMIN':   return <Navigate to="/admin/dashboard"   replace />;
    case 'HR':      return <Navigate to="/hr/dashboard"      replace />;
    case 'MANAGER': return <Navigate to="/manager/dashboard" replace />;
    default:        return <Navigate to="/employee/dashboard" replace />;
  }
};

// ─── Router ────────────────────────────────────────────────────────
export const router = createBrowserRouter([
  { path: '/login',        Component: Login },
  { path: '/unauthorized', Component: Unauthorized },
  { path: '/',             Component: RootRedirect },

  // ── Employee (/employee/*) ────────────────────────────────────────
  {
    path: '/employee',
    element: <ProtectedRoute allowedRoles={['EMPLOYEE', 'USER', 'ADMIN', 'HR', 'MANAGER']} />,
    children: [
      { path: 'dashboard', Component: EmployeeDashboard },
      { path: 'calendar',  Component: EmployeeCalendar },
      { path: 'overtime',  Component: EmployeeOvertime },
      { path: 'scan',      Component: EmployeeScan },
      { path: 'logs',      Component: EmployeeLogs },
      { path: 'leave',     Component: EmployeeLeave },
      { path: 'profile',   Component: EmployeeProfile },
      { path: '', element: <Navigate to="dashboard" replace /> },
    ],
  },

  // ── Manager (/manager/*) ─────────────────────────────────────────
  {
    path: '/manager',
    element: <ProtectedRoute allowedRoles={['MANAGER', 'ADMIN', 'HR']} />,
    children: [
      {
        path: '',
        Component: ManagerLayout,
        children: [
          { index: true,         element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard',   Component: ManagerDashboard },
          { path: 'team',        Component: TeamOverview },
          { path: 'attendance',  Component: ManagerAttendance },
          { path: 'qr-monitor',  Component: QRAttendanceMonitor },
          { path: 'shifts',      Component: ManagerShiftManagement },
          { path: 'calendar',    Component: ManagerCalendar },
          { path: 'approvals',   Component: ManagerApprovals },
          { path: 'reports',     Component: ManagerReports },
        ],
      },
    ],
  },

  // ── HR (/hr/*) ────────────────────────────────────────────────────
  {
    path: '/hr',
    element: <ProtectedRoute allowedRoles={['HR', 'ADMIN']} />,
    children: [
      {
        path: '',
        Component: HRLayout,
        children: [
          { index: true,             element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard',       Component: HRDashboard },
          { path: 'employees',       Component: Employees },
          { path: 'attendance',      Component: Attendance },
          { path: 'leave-requests',  Component: LeaveRequests },
          { path: 'holidays',        Component: HolidayCalendar },
          { path: 'reports',         Component: Reports },
          { path: 'audit-logs',      Component: AuditLogs },
          { path: 'settings',        Component: Settings },
        ],
      },
    ],
  },

  // ── Admin (/admin/*) ──────────────────────────────────────────────
  {
    path: '/admin',
    element: <ProtectedRoute allowedRoles={['ADMIN']} />,
    children: [
      {
        path: '',
        Component: AdminLayout,
        children: [
          { index: true,            element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard',      Component: AdminDashboard },
          { path: 'qr-session',     Component: QRSession },
          { path: 'employees',      Component: Employees },
          { path: 'attendance',     Component: Attendance },
          { path: 'leave-requests', Component: LeaveRequests },
          { path: 'holidays',       Component: HolidayCalendar },
          { path: 'reports',        Component: Reports },
          { path: 'audit-logs',     Component: AuditLogs },
          { path: 'settings',       Component: Settings },
        ],
      },
    ],
  },

  // ── PDF Export ───────────────────────────────────────────────────
  { path: '/pdf-export', Component: PDFExport },

  // ── Catchall ─────────────────────────────────────────────────────
  { path: '*', element: <Navigate to="/" replace /> },
]);
