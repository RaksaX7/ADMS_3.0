import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { QRSession } from "./pages/QRSession";
import { Employees } from "./pages/Employees";
import { Attendance } from "./pages/Attendance";
import { Analytics } from "./pages/Analytics";
import { Settings } from "./pages/Settings";
import { LeaveRequests } from "./pages/LeaveRequests";
import { ShiftManagement } from "./pages/ShiftManagement";
import { HolidayCalendar } from "./pages/HolidayCalendar";
import { AuditLogs } from "./pages/AuditLogs";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "qr-session", Component: QRSession },
      { path: "employees", Component: Employees },
      { path: "attendance", Component: Attendance },
      { path: "leave-requests", Component: LeaveRequests },
      { path: "shift-management", Component: ShiftManagement },
      { path: "holiday-calendar", Component: HolidayCalendar },
      { path: "analytics", Component: Analytics },
      { path: "audit-logs", Component: AuditLogs },
      { path: "settings", Component: Settings },
    ],
  },
]);
