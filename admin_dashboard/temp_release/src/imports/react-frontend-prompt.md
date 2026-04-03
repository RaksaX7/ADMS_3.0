# React Frontend Prompt — HR Attendance Dashboard

## Project Overview

Build a fully-featured, production-ready **HR Attendance Dashboard** as a React SPA. It has a **dark navy** theme (`#050c1e` background, `#22d3ee` cyan accents) using the **Inter** font. The app has 9 pages wired through React Router, uses **Recharts** for all data visualisation, **Lucide React** for icons, and **Tailwind CSS v4** for styling. All data comes from a local `mockData.ts` file (no real API calls in the initial build — later connected to the Django backend described in `django-backend-prompt.md`).

---

## 1. Tech Stack

| Tool | Version / Notes |
|---|---|
| React | 18+ with TypeScript |
| React Router | `react-router` v7 (Data Mode — `createBrowserRouter` + `RouterProvider`) |
| Tailwind CSS | v4 — inline utility classes only, no `tailwind.config.js` |
| Recharts | Latest — AreaChart, BarChart, LineChart, PieChart |
| Lucide React | Latest — used for all icons throughout |
| Inter font | Via Google Fonts CDN in `fonts.css` |

---

## 2. Design System (Exact Colour Tokens)

Use these raw hex values as inline `style` props throughout (not Tailwind color classes, except for opacity variants):

```
PAGE_BG   = '#050c1e'   ← body / root background
SIDEBAR_BG= '#060f20'   ← sidebar + header background
CARD_BG   = '#0a1628'   ← all card / panel / table backgrounds
DEEP_BG   = '#071424'   ← table headers, input backgrounds, modal inner
BORDER    = '#0f2a45'   ← all borders and dividers

ACCENT_CYAN   = '#22d3ee'   (primary accent — active nav, badges, highlights)
ACCENT_EMERALD= '#10b981'   (present / approved / success)
ACCENT_AMBER  = '#f59e0b'   (late / pending / warning)
ACCENT_RED    = '#ef4444'   (absent / rejected / danger)
ACCENT_PURPLE = '#8b5cf6'   (on-leave / night shift / maternity)

TEXT_PRIMARY  = '#ffffff' / 'text-white'
TEXT_SECONDARY= '#cbd5e1' / 'text-slate-300'
TEXT_MUTED    = '#94a3b8' / 'text-slate-400'
TEXT_FAINT    = '#4a7aa0'
TEXT_DIM      = '#3a6080'
TEXT_GHOST    = '#2a5070'

CTA_GRADIENT  = 'linear-gradient(135deg, #06b6d4, #0891b2)'  ← primary buttons
```

---

## 3. File Structure

```
src/
├── app/
│   ├── App.tsx                  ← RouterProvider entry point
│   ├── routes.tsx               ← createBrowserRouter config
│   ├── components/
│   │   ├── Layout.tsx           ← collapsible sidebar + header shell
│   │   ├── StatCard.tsx         ← reusable KPI card
│   │   ├── StatusBadge.tsx      ← coloured pill badge
│   │   └── ui/                  ← shadcn/ui primitives (optional)
│   ├── data/
│   │   └── mockData.ts          ← all mock data arrays
│   └── pages/
│       ├── Dashboard.tsx
│       ├── Employees.tsx
│       ├── Attendance.tsx
│       ├── LeaveRequests.tsx
│       ├── ShiftManagement.tsx
│       ├── HolidayCalendar.tsx
│       ├── Reports.tsx
│       ├── AuditLogs.tsx
│       └── Settings.tsx
└── styles/
    ├── fonts.css    ← @import Inter from Google Fonts
    ├── index.css
    ├── tailwind.css
    └── theme.css
```

---

## 4. Router Setup

### `/src/app/App.tsx`
```tsx
import { RouterProvider } from 'react-router';
import { router } from './routes';

export default function App() {
  return <RouterProvider router={router} />;
}
```

### `/src/app/routes.tsx`
```tsx
import { createBrowserRouter } from 'react-router';
// import all page components...

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true,              Component: Dashboard },
      { path: 'employees',        Component: Employees },
      { path: 'attendance',       Component: Attendance },
      { path: 'leave-requests',   Component: LeaveRequests },
      { path: 'shifts',           Component: ShiftManagement },
      { path: 'holidays',         Component: HolidayCalendar },
      { path: 'reports',          Component: Reports },
      { path: 'audit-logs',       Component: AuditLogs },
      { path: 'settings',         Component: Settings },
    ],
  },
]);
```

---

## 5. Mock Data (`/src/app/data/mockData.ts`)

Export the following arrays exactly:

### `employees` — 20 items
```ts
{ id, name, dept, position, status, leaveBalance, email, joinDate, avatar }
// status: 'Active' | 'On Leave' | 'Inactive'
// dept: 'Engineering' | 'Marketing' | 'HR' | 'Finance' | 'Operations' | 'Sales'
// avatar: 2-char initials string e.g. "ET"
```

Entries (exact data):
| id | name | dept | position | status | leaveBalance | email | joinDate |
|---|---|---|---|---|---|---|---|
| 1 | Emma Thompson | Engineering | Senior Developer | Active | 14 | emma.t@company.com | 2021-06-15 |
| 2 | James Wilson | Marketing | Marketing Manager | Active | 10 | james.w@company.com | 2020-03-22 |
| 3 | Sarah Chen | HR | HR Specialist | Active | 12 | sarah.c@company.com | 2022-01-10 |
| 4 | Michael Brown | Finance | Financial Analyst | Active | 8 | michael.b@company.com | 2019-09-05 |
| 5 | Jessica Davis | Operations | Operations Lead | On Leave | 3 | jessica.d@company.com | 2021-11-20 |
| 6 | Robert Martinez | Sales | Sales Representative | Active | 15 | robert.m@company.com | 2023-02-14 |
| 7 | Lisa Anderson | Engineering | DevOps Engineer | Active | 11 | lisa.a@company.com | 2022-07-08 |
| 8 | David Taylor | Marketing | Content Strategist | Active | 9 | david.t@company.com | 2021-04-30 |
| 9 | Amanda White | Finance | Senior Accountant | Active | 13 | amanda.w@company.com | 2020-08-12 |
| 10 | Christopher Lee | Engineering | QA Engineer | Active | 7 | chris.l@company.com | 2023-05-22 |
| 11 | Michelle Johnson | HR | HR Manager | Active | 12 | michelle.j@company.com | 2019-12-01 |
| 12 | Kevin Garcia | Sales | Sales Manager | Active | 6 | kevin.g@company.com | 2020-06-18 |
| 13 | Stephanie Harris | Operations | Project Coordinator | Active | 10 | steph.h@company.com | 2022-09-14 |
| 14 | Daniel Clark | Engineering | Tech Lead | Active | 14 | daniel.c@company.com | 2020-01-20 |
| 15 | Rachel Lewis | Marketing | Brand Designer | Inactive | 0 | rachel.l@company.com | 2021-08-03 |
| 16 | Thomas Robinson | Finance | Budget Analyst | Active | 9 | thomas.r@company.com | 2022-03-07 |
| 17 | Emily Walker | Sales | Account Executive | Active | 11 | emily.w@company.com | 2023-01-16 |
| 18 | Jason Hall | Operations | Logistics Manager | On Leave | 2 | jason.h@company.com | 2021-10-25 |
| 19 | Nicole Young | HR | Recruiter | Active | 13 | nicole.y@company.com | 2022-05-09 |
| 20 | Steven King | Engineering | Backend Developer | Active | 8 | steven.k@company.com | 2023-04-01 |

### `attendanceRecords` — 15 items
```ts
{ id, name, dept, date, checkIn, checkOut, workHours, status }
// status: 'Present' | 'Late' | 'Absent' | 'Leave'
// date: '2026-02-28'
// checkIn/checkOut: 'HH:MM' or '—' for Absent/Leave
// workHours: 'Xh XXm' or '—'
```

Entries: Emma Thompson Present 08:45–17:30 8h45m, James Wilson Late 09:22–18:15 8h53m, Sarah Chen Present 08:00–17:00 9h00m, Michael Brown Absent —, Jessica Davis Leave —, Robert Martinez Present 09:05–18:00 8h55m, Lisa Anderson Present 08:30–17:45 9h15m, David Taylor Late 09:45–18:30 8h45m, Amanda White Present 08:55–17:55 9h00m, Christopher Lee Present 08:20–17:20 9h00m, Michelle Johnson Present 08:00–17:00 9h00m, Kevin Garcia Absent —, Stephanie Harris Late 09:30–18:15 8h45m, Daniel Clark Present 08:15–17:30 9h15m, Thomas Robinson Present 08:50–17:50 9h00m.

### `leaveRequests` — 8 items
```ts
{ id, employee, dept, avatar, type, from, to, days, reason, status }
// type: 'Annual Leave' | 'Sick Leave' | 'Personal Leave' | 'Maternity Leave'
// status: 'Pending' | 'Approved' | 'Rejected'
```

Entries:
| id | employee | type | from | to | days | status |
|---|---|---|---|---|---|---|
| 1 | Emma Thompson | Annual Leave | 2026-03-10 | 2026-03-14 | 5 | Pending |
| 2 | James Wilson | Sick Leave | 2026-03-02 | 2026-03-03 | 2 | Approved |
| 3 | Sarah Chen | Personal Leave | 2026-03-15 | 2026-03-15 | 1 | Pending |
| 4 | Michael Brown | Annual Leave | 2026-04-01 | 2026-04-10 | 10 | Pending |
| 5 | Daniel Clark | Sick Leave | 2026-03-05 | 2026-03-05 | 1 | Approved |
| 6 | Rachel Lewis | Maternity Leave | 2026-04-15 | 2026-07-15 | 91 | Approved |
| 7 | Kevin Garcia | Annual Leave | 2026-03-20 | 2026-03-25 | 6 | Rejected |
| 8 | Nicole Young | Personal Leave | 2026-03-08 | 2026-03-08 | 1 | Pending |

### `shifts` — 4 items
```ts
{ id, name, startTime, endTime, color, assignedCount, days }
// days: array of 'Mon'|'Tue'|'Wed'|'Thu'|'Fri'|'Sat'|'Sun'
```
| name | startTime | endTime | color | assignedCount | days |
|---|---|---|---|---|---|
| Morning Shift | 07:00 | 15:00 | #10b981 | 45 | Mon–Fri |
| Day Shift | 09:00 | 17:00 | #22d3ee | 120 | Mon–Fri |
| Evening Shift | 14:00 | 22:00 | #f59e0b | 52 | Mon–Fri |
| Night Shift | 22:00 | 06:00 | #8b5cf6 | 30 | Mon–Sun |

### `holidays` — 10 items
```ts
{ id, name, date, type, description }
// type: 'Public' | 'Company'
```
New Year's Day 2026-01-01, MLK Day 2026-01-19, Presidents' Day 2026-02-16, Company Anniversary 2026-03-15 (Company), Memorial Day 2026-05-25, Independence Day 2026-07-04, Mid-Year Review Day 2026-06-30 (Company), Labor Day 2026-09-07, Thanksgiving 2026-11-26, Christmas 2026-12-25.

### `auditLogs` — 12 items
```ts
{ id, user, action, time, type }
// type: 'Leave' | 'Attendance' | 'Employee' | 'Shift' | 'Report' | 'Holiday' | 'System'
// user: 'Admin' | 'Michelle Johnson' | 'Nicole Young' | 'System'
// time: 'YYYY-MM-DD HH:mm'
```

### `monthlyAttendance` — 12 items
```ts
{ month, present, absent, late }
// month: 'Mar 25' through 'Feb 26'
// values: % integers (present ~73–88, absent ~7–18, late ~5–10)
```

### `leaveDistribution` — 5 items
```ts
{ name, value, color }
// Annual Leave 45 #22d3ee, Sick Leave 28 #10b981, Personal 15 #f59e0b,
// Maternity 8 #8b5cf6, Unpaid 4 #ef4444
```

### `lateByDept` — 6 items
```ts
{ dept, late }
// Sales 20, Operations 15, Engineering 12, Marketing 8, Finance 7, HR 5
```

### `notifications` — 5 items
```ts
{ id, message, time, type, unread }
// type: 'leave' | 'attendance' | 'report'
// First 3 are unread: true, last 2: false
```

---

## 6. Reusable Components

### 6.1 `StatCard`

Props: `title: string`, `value: string | number`, `icon: LucideIcon`, `sub?: string`, `trend?: string`, `trendUp?: boolean`, `accent?: 'cyan'|'emerald'|'amber'|'red'|'purple'`

Renders:
- Card background `#0a1628`, border varies by accent (e.g. `border-cyan-500/20`)
- Subtle gradient overlay top-left to transparent
- Top-left: accent-coloured title (small caps, tracking-widest), large white value (`text-3xl font-bold`), muted sub-text
- Top-right: large (w-12 h-12, strokeWidth 1) accent-tinted icon that scales up slightly on group-hover
- Optional trend line below sub (green for up, red for down with ↑/↓ arrow)

### 6.2 `StatusBadge`

Props: `status: string`, `showDot?: boolean`

Maps these statuses to pill styles:

| Status | Background | Text | Border | Dot |
|---|---|---|---|---|
| Present / Active / Approved | emerald-500/10 | emerald-400 | emerald-500/30 | emerald-400 |
| Late / Pending | amber-500/10 | amber-400 | amber-500/30 | amber-400 |
| Absent / Rejected | red-500/10 | red-400 | red-500/30 | red-400 |
| Leave / On Leave | blue-500/10 | blue-400 | blue-500/30 | blue-400 |
| Inactive | slate-500/10 | slate-400 | slate-500/30 | slate-400 |

Renders: `inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border`. Optional dot is a `w-1.5 h-1.5 rounded-full` span before the text.

---

## 7. Layout Component (`/src/app/components/Layout.tsx`)

Uses `Outlet` from `react-router` for page content. Full-height flex layout: sidebar + main area.

### Sidebar (left, collapsible)
- Widths: `240px` expanded / `64px` collapsed, animated via `transition-all duration-300`
- Background: `#060f20`, right border: `1px solid #0f2a45`
- **Logo area** (top): Cyan gradient icon (`Building2` from lucide), "HR ADMS" title + "Admin Panel" subtitle when expanded
- **Nav items** (8 main + 1 system):
  - Main: Dashboard, Employees, Attendance, Leave Requests, Shift Management, Holiday Calendar, Reports, Audit Logs
  - System section (separated by `borderTop`): Settings
  - Each uses `NavLink` with `end` prop for Dashboard only
  - Active: `background: rgba(6,182,212,0.12)`, `border: 1px solid rgba(6,182,212,0.25)`, `text-cyan-400`, small cyan dot on right
  - Inactive: `text-slate-500` → hover `text-slate-200`
  - Collapsed: show icon only, add `title` tooltip
  - Section label "MAIN MENU" / "SYSTEM" shown only when expanded
- **Collapse toggle** (bottom): ChevronLeft/Right button

### Header (top of main area)
- Background: `#060f20`, bottom border `#0f2a45`
- Left: current page name (white, semi-bold) + date/subtitle in dim text
- Right:
  1. Search input (w-200px, focus glows cyan border)
  2. Bell button with cyan dot badge (unread indicator)
  3. User dropdown button (avatar initials "HA" in cyan circle, "HR Admin" label, ChevronDown)
  4. User dropdown menu: "My Profile", "Preferences", divider, "Sign Out" (red)
  - Click outside overlay to close dropdown

### Main content area
- `flex-1 overflow-y-auto p-6` — renders `<Outlet />`

---

## 8. Page Specifications

### 8.1 Dashboard (`/`)

**Header row**: "Dashboard Overview" title + sub-text. Right: emerald badge showing attendance rate %.

**KPI Row** — 5 `StatCard` components in a `grid grid-cols-5` grid:
| Title | Value | Icon | Accent | Sub |
|---|---|---|---|---|
| Total Employees | 247 | Users | cyan | "20 departments" + "↑ +3 this month" trend |
| Present Today | 198 | UserCheck | emerald | "80.2% attendance" |
| On Leave Today | 12 | CalendarClock | purple | "4.9% of workforce" |
| Late Employees | 15 | Clock | amber | "Arrived after 9:15" |
| Pending Requests | 4 | FileText | red | "Awaiting approval" |

**Charts Row 1** — `grid grid-cols-12`:
- **col-span-8**: Area chart (Recharts `AreaChart`) — "Monthly Attendance Trend", 12-month `monthlyAttendance` data, 240px height. Three areas: Present (cyan #22d3ee), Late (amber), Absent (red). Each with matching gradient fill. CartesianGrid vertical=false, no axis lines. Custom tooltip shows coloured dots + name + value%. Legend row below chart using coloured line segments.
- **col-span-4**: Donut chart (`PieChart` with `innerRadius=55 outerRadius=80`) — "Leave Type Distribution" from `leaveDistribution`. Custom tooltip. Below chart: list of each type with colour dot and count.

**Charts Row 2** — `grid grid-cols-12`:
- **col-span-6**: Horizontal bar chart (`BarChart layout="vertical"`) — "Late Incidents by Department" from `lateByDept`. Bars have rounded right corners. Top 2 bars coloured red/amber, rest cyan.
- **col-span-6**: "Recent Notifications" card — list of `notifications`. Each item: bell icon (colour by type), message text, time. Unread items get a cyan left glow background + dot indicator.

**Recent Leave Requests table** — full-width card. Header "Recent Leave Requests" + "View all →" link. Shows first 5 from `leaveRequests`. Columns: Employee (avatar circle + name), Department, Type, Date Range, Days, Status badge.

**Chart card wrapper** (`ChartCard`): local component — `rounded-xl p-5`, bg `#0a1628`, border `#0f2a45`. Title (white sm semibold) + optional subtitle (muted, xs).

---

### 8.2 Employees (`/employees`)

**State**: `search`, `dept` filter (default `'All'`), `page` (default 1), `showModal` (Add Employee modal).

**Header**: "Employee Directory" + filtered count. Right: "Add Employee" CTA button (gradient).

**Filters row**:
- Search input (Search icon prefix, placeholder "Search by name, email, or position…")
- Department filter buttons: `['All','Engineering','Marketing','HR','Finance','Operations','Sales']` — active style: cyan bg/border/text

**Table** (inside card):  
Columns: Employee, Department, Position, Status, Leave Balance, Joined, Actions

- **Employee cell**: avatar circle (cyan bg/border, initials text) + name bold + email muted below
- **Status cell**: `StatusBadge` with dot
- **Leave Balance cell**: mini progress bar (max=20, cyan >10, amber 6–10, red ≤5) + numeric value
- **Actions cell**: Eye button (cyan hover) + Edit button (emerald hover)
- Row hover: `hover:bg-white/[0.02]`

**Pagination**: rows `(page-1)*8 → page*8`, prev/next chevron buttons, numbered page buttons (active: cyan style), showing X–Y of Z count.

**Add Employee Modal** (when `showModal=true`):
- Overlay: `rgba(5,12,30,0.85)`
- Modal: `max-w-lg`, bg `#0a1628`, border `#0f2a45`
- Fields: Full Name, Email Address, Position (text inputs), Department + Status (selects in 2-col grid)
- Buttons: Cancel (dark) + "Add Employee" (gradient)

---

### 8.3 Attendance (`/attendance`)

**State**: `search`, `dept`, `status`, `date` (default `'2026-02-28'`).

**Header**: "Attendance Management" + date subtitle. Right: "Export Report" outline button (cyan text).

**Summary stats row** — `grid grid-cols-4`:
| Label | Count | Icon | Colour |
|---|---|---|---|
| Present | 10 | UserCheck | emerald |
| Late | 3 | Clock | amber |
| Absent | 2 | UserX | red |
| On Leave | 1 | CalendarClock | purple |

Each stat card: coloured bg/border, icon in slightly darker circle, large white number, coloured label text.

**Filters row**:
- Search input + Date picker (`<input type="date">`) + Department filter buttons + Status filter buttons (`['All','Present','Late','Absent','Leave']`)

**Table** — Columns: Employee, Department, Date, Check In, Check Out, Work Hours, Status, Actions
- Check In: bold white if present, muted if `—`
- Check Out: normal if present, muted if `—`
- Work Hours: cyan-400 if present, slate-600 if `—`
- Status: `StatusBadge` with dot
- Actions: Edit button (emerald)

**Footer row**: "Showing X of Y records" left, "Attendance Rate: X%" right (emerald).

---

### 8.4 Leave Requests (`/leave-requests`)

**State**: `requests` (local state copy of `leaveRequests` — so approve/reject updates persist), `tab` (`'All'|'Pending'|'Approved'|'Rejected'`), `type`, `search`.

**Header**: "Leave Requests" + subtitle. Right: 3 mini stat badges (Pending amber, Approved emerald, Rejected red — showing live counts).

**Tab bar**: pill-shaped group with All/Pending/Approved/Rejected tabs (active: cyan style). Counts in parentheses on each tab.

**Filters**: Search input + Leave type filter buttons (`['All','Annual Leave','Sick Leave','Personal Leave','Maternity Leave']` — displayed without "Leave" suffix).

**Card grid** (`grid grid-cols-1 gap-4`) — each leave request is a card:
- Header row: Employee avatar + name + dept (left) | StatusBadge (right)
- Detail grid (`grid grid-cols-4`): Leave Type (cyan text), Duration (calendar icon + date range + day pill), Reason (spans 2 cols)
- **If Pending**: action bar (borderTop) with Approve button (emerald) + Reject button (red) + "Awaiting your decision" amber text (right)
- **If Approved/Rejected**: status confirmation line with icon + message

**Approve action**: `setRequests(rs => rs.map(...))` — updates status to 'Approved' in local state.  
**Reject action**: same but 'Rejected'.

---

### 8.5 Shift Management (`/shifts`)

**State**: `showCreateModal`, `showAssignModal` (holds shift ID or null), `selectedShiftId` (for card selection highlight).

**Header**: "Shift Management" + subtitle. Right: "Create Shift" CTA button.

**Shift cards** — `grid grid-cols-4`:
Each card is clickable (selects/deselects). Selected card: border changes to shift's hex colour + glow shadow.
- Icon circle (shift color bg at 20% opacity) with Clock icon
- Shift name (white semibold) + time range (monospace, shift colour)
- Employee count (Users icon + number)
- Working days pills: active days use shift colour bg; inactive days use deep bg
- "Assign Employees" button (full width, shift colour tinted)

**Weekly Schedule table** — full-width card:
Header: "Weekly Schedule Overview" + date range subtitle.
Columns: Shift | Mon | Tue | Wed | Thu | Fri | Sat | Sun | Total
- Each cell: coloured number square if > 0, "—" if 0
- Row: shift name + colour dot + time range

**Create Shift Modal**:
Fields: Shift Name, Start Time (time input), End Time (time input), Working Days (7 toggle buttons Mon–Sun, all pre-selected cyan)

**Assign Employees Modal** (triggered from each shift card's button):
Header: "Assign to {shift.name}"
Scrollable list (max-h-80) of first 10 employees with avatar + name + dept/position + CheckCircle icon
Footer: Cancel + "Save Assignment" buttons

---

### 8.6 Holiday Calendar (`/holidays`)

**State**: `currentDate` (Date, default March 2026), `holidays` (local state), `showModal`, `editHoliday`, form fields (`newName`, `newDate`, `newType`, `newDesc`).

**Header**: "Holiday Calendar" + year subtitle. Right: "Add Holiday" CTA.

**Layout**: `grid grid-cols-12`:

**Left (col-span-8)** — Calendar grid:
- Month nav row: ChevronLeft | "Month Year" | ChevronRight
- Day headers: Sun Mon Tue Wed Thu Fri Sat
- Calendar grid (`grid grid-cols-7`): 6-week grid, cells have `min-h-20`
  - Empty cells for days before month start
  - Today highlighted with cyan-500 circle around number
  - Weekend days: number in slate-600
  - Holiday days: tinted background (cyan at 5% for Public, purple at 5% for Company)
  - Holiday name shown as small pill inside the cell (cyan bg for Public, purple for Company)
  - Grid lines: border-right and border-bottom on cells using BORDER colour

**Right (col-span-4)**:
1. Legend card: Public (cyan) + Company (purple) with small coloured squares
2. "Month Holidays" card: list of holidays in current month with star icon (coloured by type), name, date, Edit + Trash2 buttons
3. "All 2026 Holidays" card: scrollable list, sorted by date, all holidays that year with colour dot + name + date (MM-DD format)

**Add/Edit Modal**:
Fields: Holiday Name (text), Date (date input) + Type (Public/Company select) in 2-col grid, Description (text)
Buttons: Cancel + "Add Holiday" / "Save Changes"

**Save logic**: if editing, update in array; if new, append with `Date.now()` as id.  
**Delete logic**: filter out by id.

---

### 8.7 Reports (`/reports`)

**Static data** (computed from `monthlyAttendance`):
- `monthlySummary`: map monthly data + random `avgHours` and `lateIncidents`
- `deptPerformance`: 6 rows with `{dept, attendance, onTime, avgHours, rating}`
  - Engineering 92% / HR 95% / Finance 90% / Marketing 87% / Operations 84% / Sales 79%
  - Rating: Excellent (#10b981), Good (#22d3ee), Average (#f59e0b), Below Avg (#ef4444)

**Header**: "Reports & Analytics" + FY subtitle. Right: 3 export buttons — "Export PDF" (red tint), "Export Excel" (emerald tint), "Download Report" (gradient).

**Summary stats row** — `grid grid-cols-4`:
| Label | Value | Colour |
|---|---|---|
| Total Working Days | 230 | cyan |
| Avg Attendance Rate | 83.5% | emerald |
| Avg Leave Days Taken | 8.2 | amber |
| Late Incidents (Total) | 312 | red |

Each: card bg `#0a1628`, colour label + large white value + muted sub + large faint icon (strokeWidth 1, 40% opacity).

**Charts row** — `grid grid-cols-12`:
- **col-span-8**: `LineChart` — "Monthly Attendance Overview", 3 lines (Present solid cyan, Late dashed amber, Absent dashed red), Legend, height 250
- **col-span-4**: "Quick Exports" card — 5 download buttons, each with label, coloured period text, and Download icon

**Department Performance** — full-width card:
- `grid grid-cols-12`: left table (col-span-7) + right bar chart (col-span-5, separated by border)
- Table columns: Department | Attendance % (with progress bar) | On-Time % (with coloured bar) | Avg Hours/Day (cyan text) | Rating (pill badge)
- Bar chart: `BarChart` with coloured bars (colour = ratingColor[rating])

---

### 8.8 Audit Logs (`/audit-logs`)

**State**: `search`, `typeFilter` (default `'All'`).

**Header**: "Audit Logs" + subtitle. Right: info badge "X total events logged" with ShieldCheck icon.

**Type config map** (colour, bg, border, Icon for each type):
```
Leave → cyan / FileText
Attendance → amber / Clock
Employee → emerald / User
Shift → purple / Calendar
Report → cyan / Download
Holiday → pink (#f472b6) / Calendar
System → slate / Settings
```

**Filters row**: Search input (260px wide) + type filter buttons (All + 7 types)

**Stats grid** — `grid grid-cols-7`:
One clickable mini-card per type (click to filter). Shows count + type name with type's icon.
Active type: coloured bg/border. All others: CARD_BG.

**Log timeline table** — full-width card:
Header row (12-col grid): Type | Action | Performed By | Timestamp
Each log row (12-col grid):
- **col-span-1**: Type badge (icon + type name, coloured)
- **col-span-6**: Action text. If action contains "Approved": prepend CheckCircle (emerald). If "Rejected": prepend XCircle (red).
- **col-span-2**: User avatar circle (cyan for human, slate gear emoji for System) + username
- **col-span-3**: Timestamp in muted text

Empty state: centered message if no logs match.

---

### 8.9 Settings (`/settings`)

**State**: `tab` (`'profile'|'notifications'|'appearance'|'security'`), `showPw` (password visibility toggle).

**Header**: "Settings" + subtitle.

**Tab bar**: Profile (User icon) | Notifications (Bell) | Appearance (Palette) | Security (Shield) — pill group, active = cyan style.

**Local helper components** (defined in the file):
- `Section({ title, children })`: card with header border + padding
- `Field({ label, sublabel, children })`: `flex items-center justify-between` — label+sublabel on left, content (w-72) on right
- `Input({ placeholder, defaultValue, type })`: dark styled input
- `Toggle({ defaultChecked })`: custom toggle switch (10px wide, slides 16px)

#### Profile tab
**Section "Personal Information"**:
- Avatar row: cyan circle "HA", name "HR Admin", email+role, "Change Avatar" ghost button
- Fields: Full Name (default "HR Admin"), Email (default "admin@company.com"), Phone, Job Title

**Section "Company Information"**:
- Fields: Company Name (default "Acme Corporation"), Working Hours (two time inputs with "to" between), Late Threshold (number input + "minutes" label)

Footer: "Save Changes" gradient button (right-aligned).

#### Notifications tab
**Section "Notification Preferences"**: 8 toggles with Field layout
| Toggle | Default |
|---|---|
| New Leave Request | on |
| Leave Approved/Rejected | on |
| Employee Absent | on |
| Late Check-ins | off |
| Report Ready | on |
| Shift Change | off |
| Holiday Reminder | on |
| System Maintenance | on |

#### Appearance tab
**Section "Display Preferences"**: 5 fields:
- Theme: Dark/Light toggle buttons (Dark active)
- Language: Globe icon + select (English US/UK, Español, Français)
- Date Format: select (YYYY-MM-DD / MM/DD/YYYY / DD/MM/YYYY / MMM DD YYYY)
- Time Format: select (24-hour / 12-hour)
- Compact Mode: Toggle (default off)

#### Security tab
**Section "Change Password"**: Current Password (with show/hide eye button), New Password, Confirm Password

**Section "Security Options"**: 4 toggles
| Toggle | Default |
|---|---|
| Two-Factor Authentication | off |
| Login Notifications | on |
| Session Timeout | on |
| Audit Trail | on |

Footer: "Save Security Settings" gradient button (right-aligned).

---

## 9. Shared Chart Styling Conventions

Use these for all Recharts charts:

```tsx
// CartesianGrid
<CartesianGrid stroke="#0f2a45" strokeDasharray="3 3" vertical={false} />

// Axes
<XAxis tick={{ fill: '#3a6080', fontSize: 11 }} axisLine={false} tickLine={false} />
<YAxis tick={{ fill: '#3a6080', fontSize: 11 }} axisLine={false} tickLine={false} />

// Custom Tooltip wrapper
<div className="rounded-lg p-3 shadow-2xl text-xs"
     style={{ background: '#071424', border: '1px solid #0f2a45' }}>
  <p className="text-slate-300 font-medium mb-1.5">{label}</p>
  {payload.map(p => (
    <p key={p.name} className="flex items-center gap-2">
      <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
      <span style={{ color: '#94a3b8' }}>{p.name}:</span>
      <span className="font-semibold text-white">{p.value}</span>
    </p>
  ))}
</div>
```

---

## 10. Common UI Patterns

### Table wrapper
```tsx
<div className="rounded-xl overflow-hidden"
     style={{ background: '#0a1628', border: '1px solid #0f2a45' }}>
  <table className="w-full">
    <thead>
      <tr style={{ background: '#071424' }}>
        {headers.map(h => (
          <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider"
              style={{ color: '#3a6080' }}>{h}</th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map((row, i) => (
        <tr key={row.id}
            className="hover:bg-white/[0.02] transition-colors"
            style={{ borderBottom: i < rows.length - 1 ? '1px solid #0f2a45' : 'none' }}>
          ...
        </tr>
      ))}
    </tbody>
  </table>
</div>
```

### Avatar circle
```tsx
<div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-cyan-400"
     style={{ background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.2)' }}>
  {initials}
</div>
```

### Filter button (active/inactive)
```tsx
style={active
  ? { background: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: '1px solid rgba(6,182,212,0.3)' }
  : { background: '#0a1628', color: '#4a7aa0', border: '1px solid #0f2a45' }
}
```

### Modal overlay
```tsx
<div className="fixed inset-0 z-50 flex items-center justify-center p-4"
     style={{ background: 'rgba(5,12,30,0.85)' }}>
  <div className="w-full max-w-lg rounded-2xl shadow-2xl"
       style={{ background: '#0a1628', border: '1px solid #0f2a45' }}>
    {/* header with X button, body with fields, footer with Cancel + Submit */}
  </div>
</div>
```

### CTA button (primary)
```tsx
<button className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white transition-all hover:opacity-90"
        style={{ background: 'linear-gradient(135deg, #06b6d4, #0891b2)' }}>
```

---

## 11. Typography Rules

- Page titles: `text-white text-xl font-semibold`
- Page subtitles: `text-sm` with `color: '#4a7aa0'`
- Card/section titles: `text-white text-sm font-semibold`
- Card subtitles: `text-xs` with `color: '#4a7aa0'`
- Table headers: `text-xs font-semibold uppercase tracking-wider` with `color: '#3a6080'`
- Table cell primary: `text-sm text-slate-200 font-medium`
- Table cell secondary: `text-sm` with `color: '#4a7aa0'`
- All font: Inter (Google Fonts — import in `fonts.css`)

---

## 12. `fonts.css`

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap');
```

Apply globally via `style={{ fontFamily: "'Inter', sans-serif" }}` on the root Layout wrapper.

---

## 13. packages to install

```bash
pnpm add react-router recharts lucide-react
```
All other dependencies (React, TypeScript, Tailwind v4, Vite) are assumed to be pre-installed in the Figma Make environment.

---

## 14. Backend Integration Notes (for when connecting to Django)

When swapping mock data for real API calls:

| Mock data export | Django endpoint |
|---|---|
| `employees` | `GET /api/v1/employees/?page=X&page_size=8&dept=X&search=X` |
| `attendanceRecords` | `GET /api/v1/attendance/?date=X&dept=X&status=X&search=X` |
| `leaveRequests` | `GET /api/v1/leaves/?status=X&leave_type=X&search=X` |
| `shifts` | `GET /api/v1/shifts/` |
| `holidays` | `GET /api/v1/holidays/?year=X&month=X` |
| `auditLogs` | `GET /api/v1/audit/?search=X&log_type=X` |
| `monthlyAttendance` | `GET /api/v1/attendance/monthly-trend/` |
| `leaveDistribution` | `GET /api/v1/leaves/distribution/` |
| `lateByDept` | `GET /api/v1/attendance/late-by-dept/` |
| `notifications` | `GET /api/v1/notifications/` |
| Dashboard KPIs | `GET /api/v1/reports/dashboard/` |

Use **JWT Bearer tokens** from `POST /api/v1/auth/login/`. Store `access` + `refresh` in `localStorage`. Add `Authorization: Bearer <token>` header to all requests. Wrap in a custom `apiClient` (Axios or fetch with interceptors).

Field name mapping (camelCase React ↔ snake_case Django):
- `leaveBalance` ↔ `leave_balance`
- `joinDate` ↔ `join_date`
- `checkIn` ↔ `check_in`
- `checkOut` ↔ `check_out`
- `workHours` ↔ `work_hours_display`
- `req.from` ↔ `from_date`
- `req.to` ↔ `to_date`
- `shift.assignedCount` ↔ `assigned_count`
- `log.time` ↔ `timestamp`
- `log.type` ↔ `log_type`
