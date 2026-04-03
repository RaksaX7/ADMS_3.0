import { createBrowserRouter, Navigate, Outlet } from 'react-router';
import { Layout }          from './components/Layout';
import { Dashboard }       from './pages/Dashboard';
import { Employees }       from './pages/Employees';
import { Attendance }      from './pages/Attendance';
import { LeaveRequests }   from './pages/LeaveRequests';
import { ShiftManagement } from './pages/ShiftManagement';
import { HolidayCalendar } from './pages/HolidayCalendar';
import { Reports }         from './pages/Reports';
import { AuditLogs }       from './pages/AuditLogs';
import { Settings }        from './pages/Settings';
import { PDFExport }       from './pages/PDFExport';
import { QrSession }       from './pages/QrSession';
import { Login }           from './pages/Login';
import { getAuthUser }     from './api/apiClient';

const ProtectedRoute = () => {
  const token = localStorage.getItem('access_token');
  if (!token) return <Navigate to="/login" replace />;

  const user = getAuthUser();
  if (!user?.is_staff) {
    // Clear invalid / non-admin token
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    return (
      <Navigate
        to="/login"
        state={{ error: "You don't have admin access. Please use an admin account." }}
        replace
      />
    );
  }
  return <Outlet />;
};

export const router = createBrowserRouter([
  {
    path: '/login',
    Component: Login,
  },
  {
    path: '/',
    Component: ProtectedRoute,
    children: [
      {
        path: '/',
        Component: Layout,
        children: [
          { index: true,             Component: Dashboard },
          { path: 'qr-session',    Component: QrSession },
          { path: 'employees',       Component: Employees },
          { path: 'attendance',      Component: Attendance },
          { path: 'leave-requests',  Component: LeaveRequests },
          { path: 'shifts',          Component: ShiftManagement },
          { path: 'holidays',        Component: HolidayCalendar },
          { path: 'reports',         Component: Reports },
          { path: 'audit-logs',      Component: AuditLogs },
          { path: 'settings',        Component: Settings },
        ],
      },
      {
        path: 'pdf-export',
        Component: PDFExport,
      },
    ],
  },
]);
