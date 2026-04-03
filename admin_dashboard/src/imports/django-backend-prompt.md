# Django Backend Prompt — HR Attendance Dashboard

## Project Overview

Build a production-ready Django REST API backend that serves as the complete backend for an HR Attendance Dashboard. The frontend is a React SPA (dark navy `#050c1e` theme, cyan `#22d3ee` accents) with 9 pages: Dashboard, Employees, Attendance, Leave Requests, Shift Management, Holiday Calendar, Reports, Audit Logs, and Settings.

---

## 1. Tech Stack & Setup

- **Python**: 3.11+
- **Django**: 4.2 LTS
- **Django REST Framework (DRF)**: 3.15+
- **Authentication**: `djangorestframework-simplejwt` (JWT access + refresh tokens)
- **CORS**: `django-cors-headers` (allow React dev server at `http://localhost:5173`)
- **Database**: PostgreSQL (use `psycopg2-binary`); SQLite acceptable for development
- **Filtering**: `django-filter` (`DjangoFilterBackend`)
- **Export**: `openpyxl` for Excel, `reportlab` or `xhtml2pdf` for PDF generation
- **Audit Logging**: custom middleware + Django signals (no third-party)
- **Environment variables**: `python-decouple` or `django-environ`

### Project Structure

```
hr_backend/
├── manage.py
├── requirements.txt
├── .env.example
├── hr_backend/
│   ├── settings.py
│   ├── urls.py
│   ├── wsgi.py
│   └── asgi.py
├── apps/
│   ├── accounts/          # User auth, admin profile, JWT
│   ├── employees/         # Employee model + CRUD
│   ├── attendance/        # Attendance records
│   ├── leaves/            # Leave requests + approval workflow
│   ├── shifts/            # Shift definitions + assignments
│   ├── holidays/          # Holiday calendar
│   ├── reports/           # Aggregated analytics endpoints
│   ├── audit/             # Audit log model + auto-capture
│   └── notifications/     # In-app notifications
└── core/
    ├── middleware.py       # Audit trail middleware
    ├── permissions.py      # Custom DRF permissions
    └── pagination.py       # Standard pagination classes
```

---

## 2. Data Models

### 2.1 `accounts.User` (extends AbstractUser)

```python
class User(AbstractUser):
    full_name      = models.CharField(max_length=150)
    job_title      = models.CharField(max_length=100, default="HR Administrator")
    phone          = models.CharField(max_length=30, blank=True)
    avatar_initials= models.CharField(max_length=4, blank=True)  # e.g. "HA"
    # Notification preferences (JSONField)
    notification_prefs = models.JSONField(default=dict)
    # Appearance / system preferences
    date_format    = models.CharField(max_length=20, default="YYYY-MM-DD")
    time_format    = models.CharField(max_length=10, default="24h")
    language       = models.CharField(max_length=20, default="en-US")
    compact_mode   = models.BooleanField(default=False)
    # Security
    two_factor_enabled   = models.BooleanField(default=False)
    login_notifications  = models.BooleanField(default=True)
    session_timeout      = models.BooleanField(default=True)
    audit_trail_enabled  = models.BooleanField(default=True)
```

### 2.2 `accounts.CompanySettings`

```python
class CompanySettings(models.Model):
    company_name      = models.CharField(max_length=200, default="Acme Corporation")
    work_start_time   = models.TimeField(default="09:00")
    work_end_time     = models.TimeField(default="17:00")
    late_threshold_minutes = models.PositiveIntegerField(default=15)
    # Singleton: always pk=1
    class Meta:
        verbose_name = "Company Settings"
```

### 2.3 `employees.Employee`

```python
DEPT_CHOICES = [
    ("Engineering", "Engineering"),
    ("Marketing", "Marketing"),
    ("HR", "HR"),
    ("Finance", "Finance"),
    ("Operations", "Operations"),
    ("Sales", "Sales"),
]

STATUS_CHOICES = [
    ("Active", "Active"),
    ("Inactive", "Inactive"),
    ("On Leave", "On Leave"),
]

class Employee(models.Model):
    name          = models.CharField(max_length=150)
    email         = models.EmailField(unique=True)
    dept          = models.CharField(max_length=50, choices=DEPT_CHOICES)
    position      = models.CharField(max_length=100)
    status        = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Active")
    leave_balance = models.PositiveIntegerField(default=20)
    join_date     = models.DateField()
    avatar        = models.CharField(max_length=4)   # initials, e.g. "ET"
    created_at    = models.DateTimeField(auto_now_add=True)
    updated_at    = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.dept})"
```

### 2.4 `attendance.AttendanceRecord`

```python
ATTENDANCE_STATUS = [
    ("Present", "Present"),
    ("Late",    "Late"),
    ("Absent",  "Absent"),
    ("Leave",   "Leave"),
]

class AttendanceRecord(models.Model):
    employee   = models.ForeignKey("employees.Employee", on_delete=models.CASCADE, related_name="attendance_records")
    date       = models.DateField()
    check_in   = models.TimeField(null=True, blank=True)
    check_out  = models.TimeField(null=True, blank=True)
    work_hours = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)  # hours as float, e.g. 8.75
    status     = models.CharField(max_length=20, choices=ATTENDANCE_STATUS, default="Present")
    note       = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("employee", "date")
        ordering = ["-date", "employee__name"]

    @property
    def work_hours_display(self):
        if self.work_hours is None:
            return "—"
        h = int(self.work_hours)
        m = int((self.work_hours - h) * 60)
        return f"{h}h {m:02d}m"
```

### 2.5 `leaves.LeaveRequest`

```python
LEAVE_TYPES = [
    ("Annual Leave",    "Annual Leave"),
    ("Sick Leave",      "Sick Leave"),
    ("Personal Leave",  "Personal Leave"),
    ("Maternity Leave", "Maternity Leave"),
    ("Unpaid Leave",    "Unpaid Leave"),
]

LEAVE_STATUS = [
    ("Pending",  "Pending"),
    ("Approved", "Approved"),
    ("Rejected", "Rejected"),
]

class LeaveRequest(models.Model):
    employee      = models.ForeignKey("employees.Employee", on_delete=models.CASCADE, related_name="leave_requests")
    leave_type    = models.CharField(max_length=30, choices=LEAVE_TYPES)
    from_date     = models.DateField()
    to_date       = models.DateField()
    days          = models.PositiveIntegerField()   # calculated or entered
    reason        = models.TextField()
    status        = models.CharField(max_length=20, choices=LEAVE_STATUS, default="Pending")
    reviewed_by   = models.ForeignKey(
        "accounts.User", null=True, blank=True,
        on_delete=models.SET_NULL, related_name="reviewed_leaves"
    )
    reviewed_at   = models.DateTimeField(null=True, blank=True)
    created_at    = models.DateTimeField(auto_now_add=True)
    updated_at    = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        # Auto-calculate days if not set
        if self.from_date and self.to_date:
            delta = (self.to_date - self.from_date).days + 1
            self.days = max(delta, 1)
        super().save(*args, **kwargs)
```

### 2.6 `shifts.Shift`

```python
class Shift(models.Model):
    name           = models.CharField(max_length=100, unique=True)
    start_time     = models.TimeField()
    end_time       = models.TimeField()
    color          = models.CharField(max_length=9, default="#22d3ee")  # hex color
    working_days   = models.JSONField(default=list)  # e.g. ["Mon","Tue","Wed","Thu","Fri"]
    created_at     = models.DateTimeField(auto_now_add=True)

    @property
    def assigned_count(self):
        return self.assignments.filter(is_active=True).count()

    def __str__(self):
        return self.name

class ShiftAssignment(models.Model):
    shift      = models.ForeignKey(Shift, on_delete=models.CASCADE, related_name="assignments")
    employee   = models.ForeignKey("employees.Employee", on_delete=models.CASCADE, related_name="shift_assignments")
    is_active  = models.BooleanField(default=True)
    assigned_at = models.DateTimeField(auto_now_add=True)
    assigned_by = models.ForeignKey("accounts.User", null=True, on_delete=models.SET_NULL)

    class Meta:
        unique_together = ("shift", "employee")
```

### 2.7 `holidays.Holiday`

```python
HOLIDAY_TYPES = [
    ("Public",  "Public"),
    ("Company", "Company"),
]

class Holiday(models.Model):
    name        = models.CharField(max_length=200)
    date        = models.DateField(unique=True)
    holiday_type = models.CharField(max_length=20, choices=HOLIDAY_TYPES, default="Public")
    description = models.TextField(blank=True)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["date"]
```

### 2.8 `audit.AuditLog`

```python
AUDIT_TYPES = [
    ("Leave",      "Leave"),
    ("Attendance", "Attendance"),
    ("Employee",   "Employee"),
    ("Shift",      "Shift"),
    ("Report",     "Report"),
    ("Holiday",    "Holiday"),
    ("System",     "System"),
]

class AuditLog(models.Model):
    user        = models.CharField(max_length=150)   # store display name or "System"
    action      = models.TextField()
    log_type    = models.CharField(max_length=20, choices=AUDIT_TYPES, default="System")
    timestamp   = models.DateTimeField(auto_now_add=True)
    ip_address  = models.GenericIPAddressField(null=True, blank=True)
    extra_data  = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ["-timestamp"]
```

### 2.9 `notifications.Notification`

```python
NOTIF_TYPES = [
    ("leave",      "Leave"),
    ("attendance", "Attendance"),
    ("report",     "Report"),
    ("shift",      "Shift"),
    ("system",     "System"),
]

class Notification(models.Model):
    recipient   = models.ForeignKey("accounts.User", on_delete=models.CASCADE, related_name="notifications")
    message     = models.TextField()
    notif_type  = models.CharField(max_length=20, choices=NOTIF_TYPES, default="system")
    is_unread   = models.BooleanField(default=True)
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
```

---

## 3. REST API Endpoints

All endpoints are prefixed with `/api/v1/`. All non-auth endpoints require JWT Bearer token (`Authorization: Bearer <access_token>`).

### 3.1 Authentication — `/api/v1/auth/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login/` | Obtain JWT tokens. Body: `{username, password}`. Returns `{access, refresh, user: {id, username, full_name, avatar_initials}}` |
| POST | `/auth/refresh/` | Refresh access token. Body: `{refresh}` |
| POST | `/auth/logout/` | Blacklist refresh token. Body: `{refresh}` |
| GET  | `/auth/me/` | Return current authenticated user profile |

### 3.2 Employees — `/api/v1/employees/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/employees/` | List all employees. Supports: `?search=<str>` (name/email/position), `?dept=Engineering`, `?status=Active`, `?page=1&page_size=8` |
| POST   | `/employees/` | Create employee. Body: `{name, email, dept, position, status, leave_balance, join_date}` |
| GET    | `/employees/{id}/` | Retrieve single employee |
| PUT    | `/employees/{id}/` | Full update |
| PATCH  | `/employees/{id}/` | Partial update |
| DELETE | `/employees/{id}/` | Soft-delete (set status = "Inactive") |
| GET    | `/employees/stats/` | Returns `{total, active, on_leave, inactive, by_dept: [{dept, count}]}` |

**Query params for list:**
- `search` — filters name, email, position (case-insensitive contains)
- `dept` — exact match on dept field
- `status` — exact match on status field
- `ordering` — `name`, `-name`, `join_date`, `-join_date`

### 3.3 Attendance — `/api/v1/attendance/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/attendance/` | List records. Supports `?date=2026-02-28`, `?dept=`, `?status=`, `?employee_id=`, `?search=<name>`, pagination |
| POST   | `/attendance/` | Create record |
| GET    | `/attendance/{id}/` | Retrieve |
| PUT    | `/attendance/{id}/` | Full update |
| PATCH  | `/attendance/{id}/` | Partial update |
| GET    | `/attendance/summary/` | Returns daily summary for a date: `{date, present, late, absent, leave, total, attendance_rate}`. Uses `?date=YYYY-MM-DD` |
| GET    | `/attendance/monthly-trend/` | Returns 12-month rolling data: `[{month: "Mar 25", present: 82, absent: 11, late: 7}, ...]` — percentages of total employees |
| GET    | `/attendance/late-by-dept/` | Returns `[{dept, late}]` for current month |
| POST   | `/attendance/export/` | Generates and returns CSV/Excel export. Body: `{format: "csv"|"excel", date_from, date_to, dept}` |

### 3.4 Leave Requests — `/api/v1/leaves/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/leaves/` | List all leave requests. Supports `?status=Pending`, `?leave_type=`, `?employee_id=`, `?search=<name>`, `?date_from=`, `?date_to=`, pagination |
| POST   | `/leaves/` | Create leave request. Body: `{employee_id, leave_type, from_date, to_date, reason}`. `days` auto-calculated |
| GET    | `/leaves/{id}/` | Retrieve |
| PUT    | `/leaves/{id}/` | Full update (only when Pending) |
| PATCH  | `/leaves/{id}/` | Partial update |
| DELETE | `/leaves/{id}/` | Delete (only when Pending) |
| POST   | `/leaves/{id}/approve/` | Approve leave. Sets `status=Approved`, records `reviewed_by` + `reviewed_at`. Deducts from employee `leave_balance`. Creates AuditLog entry |
| POST   | `/leaves/{id}/reject/` | Reject leave. Sets `status=Rejected`. Creates AuditLog entry |
| GET    | `/leaves/stats/` | Returns `{total, pending, approved, rejected}` |
| GET    | `/leaves/distribution/` | Returns `[{name: "Annual Leave", value: 45, color: "#22d3ee"}]` for pie chart |

### 3.5 Shifts — `/api/v1/shifts/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/shifts/` | List all shifts with `assigned_count` |
| POST   | `/shifts/` | Create shift. Body: `{name, start_time, end_time, color, working_days: ["Mon","Tue",...]}` |
| GET    | `/shifts/{id}/` | Retrieve shift |
| PUT    | `/shifts/{id}/` | Full update |
| PATCH  | `/shifts/{id}/` | Partial update |
| DELETE | `/shifts/{id}/` | Delete |
| GET    | `/shifts/{id}/employees/` | List employees assigned to this shift |
| POST   | `/shifts/{id}/assign/` | Assign employees. Body: `{employee_ids: [1,2,3]}`. Creates/updates ShiftAssignments |
| DELETE | `/shifts/{id}/unassign/` | Remove employees. Body: `{employee_ids: [1,2]}` |
| GET    | `/shifts/weekly-schedule/` | Returns `{shifts: [{id, name, color, start_time, end_time, schedule: {Mon: 12, Tue: 11, ...}, total: 58}]}` for the current week |

### 3.6 Holidays — `/api/v1/holidays/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/holidays/` | List holidays. Supports `?year=2026`, `?month=3`, `?holiday_type=Public` |
| POST   | `/holidays/` | Create. Body: `{name, date, holiday_type, description}` |
| GET    | `/holidays/{id}/` | Retrieve |
| PUT    | `/holidays/{id}/` | Full update |
| PATCH  | `/holidays/{id}/` | Partial update |
| DELETE | `/holidays/{id}/` | Delete |
| GET    | `/holidays/by-month/` | Returns `{year: 2026, month: 3, holidays: [...]}` for calendar view. `?year=&month=` |

### 3.7 Reports — `/api/v1/reports/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/reports/dashboard/` | KPI summary: `{total_employees, present_today, on_leave_today, late_today, pending_requests, attendance_rate}` |
| GET    | `/reports/monthly-attendance/` | 12-month trend array for area/line chart |
| GET    | `/reports/leave-distribution/` | Leave type breakdown for pie chart |
| GET    | `/reports/late-by-dept/` | Late incidents by dept for bar chart |
| GET    | `/reports/dept-performance/` | Per-department: `[{dept, attendance, on_time, avg_hours, rating}]` |
| GET    | `/reports/summary-stats/` | YTD stats: `{working_days, avg_attendance_rate, avg_leave_days, total_late_incidents}` |
| POST   | `/reports/export/` | Export report. Body: `{report_type: "attendance"|"leave"|"late"|"dept_performance"|"leave_balance", format: "pdf"|"excel", period: {from, to}}`. Returns file download |

### 3.8 Audit Logs — `/api/v1/audit/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/audit/` | List audit logs (read-only). Supports `?search=<action or user>`, `?log_type=Leave`, `?date_from=`, `?date_to=`, pagination |
| GET    | `/audit/stats/` | Returns `{total, by_type: {Leave: 3, Attendance: 2, ...}}` |

### 3.9 Notifications — `/api/v1/notifications/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/notifications/` | List notifications for current user. Supports `?unread_only=true` |
| PATCH  | `/notifications/{id}/read/` | Mark one as read |
| POST   | `/notifications/mark-all-read/` | Mark all as read for current user |
| GET    | `/notifications/unread-count/` | Returns `{count: 3}` |

### 3.10 Settings — `/api/v1/settings/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/settings/profile/` | Get current user's profile settings |
| PATCH  | `/settings/profile/` | Update profile: `{full_name, email, phone, job_title}` |
| PATCH  | `/settings/notifications/` | Update notification prefs: `{new_leave_request: true, leave_approved: true, ...}` |
| PATCH  | `/settings/appearance/` | Update appearance: `{date_format, time_format, language, compact_mode}` |
| PATCH  | `/settings/security/` | Update security: `{two_factor_enabled, login_notifications, session_timeout}` |
| POST   | `/settings/change-password/` | Body: `{current_password, new_password, confirm_password}` |
| GET    | `/settings/company/` | Get company settings (singleton) |
| PATCH  | `/settings/company/` | Update company settings |

---

## 4. Serializers

### 4.1 Employee Serializers

```python
class EmployeeListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Employee
        fields = ["id", "name", "email", "dept", "position", "status",
                  "leave_balance", "join_date", "avatar"]

class EmployeeDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Employee
        fields = "__all__"

class EmployeeCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Employee
        fields = ["name", "email", "dept", "position", "status", "leave_balance", "join_date"]

    def validate(self, data):
        # Auto-generate avatar initials from name if not provided
        if "name" in data and "avatar" not in data:
            parts = data["name"].split()
            data["avatar"] = "".join(p[0].upper() for p in parts[:2])
        return data
```

### 4.2 Attendance Serializers

```python
class AttendanceRecordSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source="employee.name", read_only=True)
    employee_dept = serializers.CharField(source="employee.dept", read_only=True)
    work_hours_display = serializers.SerializerMethodField()

    class Meta:
        model = AttendanceRecord
        fields = ["id", "employee", "employee_name", "employee_dept", "date",
                  "check_in", "check_out", "work_hours", "work_hours_display", "status", "note"]

    def get_work_hours_display(self, obj):
        return obj.work_hours_display
```

### 4.3 Leave Request Serializers

```python
class LeaveRequestListSerializer(serializers.ModelSerializer):
    employee_name   = serializers.CharField(source="employee.name", read_only=True)
    employee_dept   = serializers.CharField(source="employee.dept", read_only=True)
    employee_avatar = serializers.CharField(source="employee.avatar", read_only=True)

    class Meta:
        model = LeaveRequest
        fields = ["id", "employee", "employee_name", "employee_dept", "employee_avatar",
                  "leave_type", "from_date", "to_date", "days", "reason", "status",
                  "reviewed_by", "reviewed_at", "created_at"]

class LeaveRequestCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeaveRequest
        fields = ["employee", "leave_type", "from_date", "to_date", "reason"]

    def validate(self, data):
        if data["from_date"] > data["to_date"]:
            raise serializers.ValidationError({"from_date": "Start date must be before end date."})
        return data
```

### 4.4 Shift Serializers

```python
class ShiftSerializer(serializers.ModelSerializer):
    assigned_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Shift
        fields = ["id", "name", "start_time", "end_time", "color", "working_days", "assigned_count", "created_at"]
```

---

## 5. ViewSets

Use `ModelViewSet` for all CRUD resources. Add custom `@action` decorators for non-standard endpoints:

```python
# Example: LeaveRequest ViewSet
class LeaveRequestViewSet(viewsets.ModelViewSet):
    queryset = LeaveRequest.objects.select_related("employee", "reviewed_by")
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ["status", "leave_type", "employee"]
    search_fields = ["employee__name", "employee__email", "reason"]
    ordering_fields = ["created_at", "from_date"]
    ordering = ["-created_at"]
    pagination_class = StandardPagination

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return LeaveRequestCreateSerializer
        return LeaveRequestListSerializer

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        leave = self.get_object()
        if leave.status != "Pending":
            return Response({"detail": "Only pending requests can be approved."}, status=400)
        leave.status = "Approved"
        leave.reviewed_by = request.user
        leave.reviewed_at = now()
        leave.save()
        # Deduct leave balance
        leave.employee.leave_balance = max(0, leave.employee.leave_balance - leave.days)
        leave.employee.save(update_fields=["leave_balance"])
        # Create audit log
        AuditLog.objects.create(
            user=request.user.get_full_name() or request.user.username,
            action=f"Approved leave request for {leave.employee.name} ({leave.leave_type}, {leave.from_date}–{leave.to_date})",
            log_type="Leave",
        )
        # Create notification
        Notification.objects.create(
            recipient=request.user,
            message=f"Leave request for {leave.employee.name} has been approved.",
            notif_type="leave",
        )
        return Response(LeaveRequestListSerializer(leave).data)

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        leave = self.get_object()
        if leave.status != "Pending":
            return Response({"detail": "Only pending requests can be rejected."}, status=400)
        leave.status = "Rejected"
        leave.reviewed_by = request.user
        leave.reviewed_at = now()
        leave.save()
        AuditLog.objects.create(
            user=request.user.get_full_name() or request.user.username,
            action=f"Rejected leave request for {leave.employee.name} ({leave.leave_type}, {leave.from_date}–{leave.to_date})",
            log_type="Leave",
        )
        return Response(LeaveRequestListSerializer(leave).data)

    @action(detail=False, methods=["get"])
    def stats(self, request):
        qs = self.get_queryset()
        return Response({
            "total":    qs.count(),
            "pending":  qs.filter(status="Pending").count(),
            "approved": qs.filter(status="Approved").count(),
            "rejected": qs.filter(status="Rejected").count(),
        })

    @action(detail=False, methods=["get"])
    def distribution(self, request):
        COLOR_MAP = {
            "Annual Leave":    "#22d3ee",
            "Sick Leave":      "#10b981",
            "Personal Leave":  "#f59e0b",
            "Maternity Leave": "#8b5cf6",
            "Unpaid Leave":    "#ef4444",
        }
        from django.db.models import Count
        qs = LeaveRequest.objects.filter(status="Approved").values("leave_type").annotate(value=Count("id"))
        data = [{"name": r["leave_type"], "value": r["value"], "color": COLOR_MAP.get(r["leave_type"], "#94a3b8")} for r in qs]
        return Response(data)
```

---

## 6. Reports ViewSet

```python
class ReportsViewSet(viewsets.ViewSet):

    @action(detail=False, methods=["get"])
    def dashboard(self, request):
        today = date.today()
        total_employees = Employee.objects.filter(status="Active").count()
        today_attendance = AttendanceRecord.objects.filter(date=today)
        present_today = today_attendance.filter(status__in=["Present", "Late"]).count()
        on_leave_today = today_attendance.filter(status="Leave").count()
        late_today     = today_attendance.filter(status="Late").count()
        pending_requests = LeaveRequest.objects.filter(status="Pending").count()
        attendance_rate = round((present_today / total_employees * 100), 1) if total_employees else 0
        return Response({
            "total_employees":  total_employees,
            "present_today":    present_today,
            "on_leave_today":   on_leave_today,
            "late_today":       late_today,
            "pending_requests": pending_requests,
            "attendance_rate":  attendance_rate,
        })

    @action(detail=False, methods=["get"])
    def monthly_attendance(self, request):
        # Return last 12 months of attendance trend
        # Each entry: {month: "Mar 25", present: 82, absent: 11, late: 7}
        # Values are % of total active employees at the time
        ...

    @action(detail=False, methods=["get"])
    def late_by_dept(self, request):
        # Return late incidents by dept for current month
        # [{dept: "Sales", late: 20}, ...]
        ...

    @action(detail=False, methods=["get"])
    def dept_performance(self, request):
        # Return per-dept: attendance%, on-time%, avg_hours, rating
        # Rating: Excellent ≥90%, Good ≥85%, Average ≥80%, Below Avg <80%
        ...

    @action(detail=False, methods=["post"])
    def export(self, request):
        # report_type: "attendance" | "leave" | "late" | "dept_performance" | "leave_balance"
        # format: "pdf" | "excel"
        # Returns FileResponse
        ...
```

---

## 7. Audit Logging — Automatic Capture

### 7.1 Signals (Django signals on model save)

```python
# audit/signals.py
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver

@receiver(post_save, sender=Employee)
def log_employee_change(sender, instance, created, **kwargs):
    action = f"{'Added new employee' if created else 'Updated employee profile for'}: {instance.name} ({instance.dept} Dept.)"
    AuditLog.objects.create(user="System", action=action, log_type="Employee")

@receiver(post_save, sender=Holiday)
def log_holiday_change(sender, instance, created, **kwargs):
    action = f"{'Added holiday' if created else 'Updated holiday'}: {instance.name} ({instance.date})"
    AuditLog.objects.create(user="System", action=action, log_type="Holiday")
```

### 7.2 Middleware (attach request.user to signals)

```python
# core/middleware.py
import threading
_local = threading.local()

class AuditMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        _local.current_user = getattr(request, "user", None)
        response = self.get_response(request)
        return response
```

---

## 8. Pagination

```python
# core/pagination.py
from rest_framework.pagination import PageNumberPagination

class StandardPagination(PageNumberPagination):
    page_size = 8
    page_size_query_param = "page_size"
    max_page_size = 100

    def get_paginated_response(self, data):
        return Response({
            "count":       self.page.paginator.count,
            "total_pages": self.page.paginator.num_pages,
            "current_page": self.page.number,
            "page_size":   self.get_page_size(self.request),
            "next":        self.get_next_link(),
            "previous":    self.get_previous_link(),
            "results":     data,
        })
```

---

## 9. URL Configuration

```python
# hr_backend/urls.py
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

router = DefaultRouter()
router.register("employees",     EmployeeViewSet,      basename="employee")
router.register("attendance",    AttendanceViewSet,    basename="attendance")
router.register("leaves",        LeaveRequestViewSet,  basename="leave")
router.register("shifts",        ShiftViewSet,         basename="shift")
router.register("holidays",      HolidayViewSet,       basename="holiday")
router.register("reports",       ReportsViewSet,       basename="report")
router.register("audit",         AuditLogViewSet,      basename="audit")
router.register("notifications", NotificationViewSet,  basename="notification")

urlpatterns = [
    path("admin/",         admin.site.urls),
    path("api/v1/",        include(router.urls)),
    path("api/v1/auth/login/",   TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/v1/auth/refresh/", TokenRefreshView.as_view(),   name="token_refresh"),
    path("api/v1/auth/me/",      CurrentUserView.as_view(),    name="current_user"),
    path("api/v1/settings/",     include("apps.accounts.urls")),
]
```

---

## 10. Settings Configuration

```python
# hr_backend/settings.py

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # Third-party
    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "corsheaders",
    "django_filters",
    # Local apps
    "apps.accounts",
    "apps.employees",
    "apps.attendance",
    "apps.leaves",
    "apps.shifts",
    "apps.holidays",
    "apps.reports",
    "apps.audit",
    "apps.notifications",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",   # must be first
    "django.middleware.security.SecurityMiddleware",
    "core.middleware.AuditMiddleware",         # custom audit
    # ... default Django middleware
]

AUTH_USER_MODEL = "accounts.User"

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ],
    "DEFAULT_PAGINATION_CLASS": "core.pagination.StandardPagination",
    "PAGE_SIZE": 8,
}

from datetime import timedelta
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME":  timedelta(hours=8),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS":  True,
    "BLACKLIST_AFTER_ROTATION": True,
    "AUTH_HEADER_TYPES": ("Bearer",),
}

CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:3000",
]
CORS_ALLOW_CREDENTIALS = True

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME":     config("DB_NAME", default="hr_db"),
        "USER":     config("DB_USER", default="postgres"),
        "PASSWORD": config("DB_PASSWORD", default=""),
        "HOST":     config("DB_HOST", default="localhost"),
        "PORT":     config("DB_PORT", default="5432"),
    }
}
```

---

## 11. Django Admin Configuration

Register all models with rich admin classes:

```python
# employees/admin.py
@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display  = ["name", "email", "dept", "position", "status", "leave_balance", "join_date"]
    list_filter   = ["dept", "status"]
    search_fields = ["name", "email", "position"]
    ordering      = ["name"]

# attendance/admin.py
@admin.register(AttendanceRecord)
class AttendanceAdmin(admin.ModelAdmin):
    list_display  = ["employee", "date", "check_in", "check_out", "status"]
    list_filter   = ["status", "date", "employee__dept"]
    date_hierarchy = "date"

# leaves/admin.py
@admin.register(LeaveRequest)
class LeaveRequestAdmin(admin.ModelAdmin):
    list_display  = ["employee", "leave_type", "from_date", "to_date", "days", "status"]
    list_filter   = ["status", "leave_type"]
    actions       = ["approve_selected", "reject_selected"]

# audit/admin.py
@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display  = ["log_type", "user", "action", "timestamp"]
    list_filter   = ["log_type", "timestamp"]
    search_fields = ["action", "user"]
    readonly_fields = ["user", "action", "log_type", "timestamp", "ip_address"]
```

---

## 12. Management Commands

```python
# employees/management/commands/seed_data.py
# python manage.py seed_data
# Populates DB with the exact 20 employees, 15 attendance records,
# 8 leave requests, 4 shifts, 10 holidays, and 12 audit log entries
# from the frontend mock data so the React app works out of the box.
```

Seed exactly this data (from `mockData.ts`):

**20 Employees** (Emma Thompson, James Wilson, Sarah Chen, Michael Brown, Jessica Davis, Robert Martinez, Lisa Anderson, David Taylor, Amanda White, Christopher Lee, Michelle Johnson, Kevin Garcia, Stephanie Harris, Daniel Clark, Rachel Lewis, Thomas Robinson, Emily Walker, Jason Hall, Nicole Young, Steven King)

**4 Shifts** (Morning 07:00–15:00, Day 09:00–17:00, Evening 14:00–22:00, Night 22:00–06:00)

**10 Holidays** (New Year's Day through Christmas Day 2026)

**8 Leave Requests** (with proper statuses: Pending/Approved/Rejected)

**15 Attendance Records** for 2026-02-28

**12 Audit Log Entries** matching frontend mock data

---

## 13. API Response Format Examples

### Employee List Response
```json
{
  "count": 20,
  "total_pages": 3,
  "current_page": 1,
  "page_size": 8,
  "next": "http://localhost:8000/api/v1/employees/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "name": "Emma Thompson",
      "email": "emma.t@company.com",
      "dept": "Engineering",
      "position": "Senior Developer",
      "status": "Active",
      "leave_balance": 14,
      "join_date": "2021-06-15",
      "avatar": "ET"
    }
  ]
}
```

### Dashboard Stats Response
```json
{
  "total_employees": 247,
  "present_today": 198,
  "on_leave_today": 12,
  "late_today": 15,
  "pending_requests": 4,
  "attendance_rate": 80.2
}
```

### Monthly Attendance Response
```json
[
  { "month": "Mar 25", "present": 82, "absent": 11, "late": 7 },
  { "month": "Apr 25", "present": 86, "absent": 9,  "late": 5 }
]
```

### Leave Request Approve Response
```json
{
  "id": 1,
  "employee": 1,
  "employee_name": "Emma Thompson",
  "employee_dept": "Engineering",
  "employee_avatar": "ET",
  "leave_type": "Annual Leave",
  "from_date": "2026-03-10",
  "to_date": "2026-03-14",
  "days": 5,
  "reason": "Family vacation trip overseas",
  "status": "Approved",
  "reviewed_by": 1,
  "reviewed_at": "2026-02-28T14:30:00Z",
  "created_at": "2026-02-27T10:00:00Z"
}
```

---

## 14. Error Handling

Return consistent error responses:

```json
// 400 Bad Request
{
  "success": false,
  "errors": {
    "email": ["A user with this email already exists."],
    "from_date": ["Start date must be before end date."]
  }
}

// 401 Unauthorized
{
  "detail": "Authentication credentials were not provided."
}

// 403 Forbidden
{
  "detail": "You do not have permission to perform this action."
}

// 404 Not Found
{
  "detail": "Not found."
}
```

Use a custom exception handler in DRF settings:
```python
REST_FRAMEWORK = {
    "EXCEPTION_HANDLER": "core.exceptions.custom_exception_handler"
}
```

---

## 15. Requirements File

```
Django==4.2.16
djangorestframework==3.15.2
djangorestframework-simplejwt==5.3.1
django-cors-headers==4.3.1
django-filter==24.2
psycopg2-binary==2.9.9
python-decouple==3.8
openpyxl==3.1.2
reportlab==4.2.0
Pillow==10.3.0
```

---

## 16. `.env.example`

```env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=hr_db
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_HOST=localhost
DB_PORT=5432
```

---

## 17. Frontend Integration Notes

The React frontend expects these exact field names and response shapes:

| Frontend field | Django field | Notes |
|----------------|-------------|-------|
| `emp.name` | `employee.name` | Direct |
| `emp.dept` | `employee.dept` | Direct |
| `emp.leaveBalance` | `employee.leave_balance` | camelCase ↔ snake_case |
| `req.employee` | `leave_request.employee_name` | Nested read |
| `req.from` | `leave_request.from_date` | Date as string `YYYY-MM-DD` |
| `rec.checkIn` | `attendance.check_in` | Time as `HH:MM` string |
| `rec.workHours` | `attendance.work_hours_display` | Formatted string `"8h 45m"` or `"—"` |
| `shift.assignedCount` | `shift.assigned_count` | Computed property |
| `log.time` | `audit_log.timestamp` | Format as `"YYYY-MM-DD HH:mm"` in serializer |
| `log.type` | `audit_log.log_type` | Direct |

All list endpoints that the frontend filters by department should accept the exact department names: `Engineering`, `Marketing`, `HR`, `Finance`, `Operations`, `Sales`.

All status values must match exactly: `Active`, `Inactive`, `On Leave` (Employee); `Present`, `Late`, `Absent`, `Leave` (Attendance); `Pending`, `Approved`, `Rejected` (Leave).

---

## 18. Superuser Bootstrap

```bash
python manage.py migrate
python manage.py seed_data
python manage.py createsuperuser
# Username: admin | Email: admin@company.com | Password: admin123
python manage.py runserver
```

The default admin credentials match the HR Admin shown in the React frontend header.
