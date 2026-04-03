import { createBrowserRouter } from 'react-router';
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

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true,             Component: Dashboard },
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
    path: '/pdf-export',
    Component: PDFExport,
  },
]);