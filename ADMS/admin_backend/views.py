import csv
from django.http import HttpResponse

"""
admin_backend/views.py

All views for the standalone Admin Backend.

Endpoints:
    POST  /api/admin/login/           — admin-only login, returns JWT pair
    GET   /api/admin/users/           — list all admin users
    POST  /api/admin/users/           — create a new admin user
    GET   /api/admin/users/<id>/      — retrieve single admin user
    PATCH /api/admin/users/<id>/      — update admin user
    DELETE /api/admin/users/<id>/     — deactivate (soft-delete) admin user
    GET   /api/admin/settings/        — list all system settings
    POST  /api/admin/settings/        — upsert a setting
    GET   /api/admin/reports/         — aggregate HR stats (read-only)
"""

from rest_framework import viewsets, status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.utils import timezone
from datetime import timedelta

from .models import AdminUser, SystemSetting
from .permissions import IsAdminRole
from .serializers import (
    AdminLoginSerializer,
    AdminUserSerializer,
    AdminUserCreateSerializer,
    AdminUserUpdateSerializer,
    SystemSettingSerializer,
    ReportsOverviewSerializer,
)


# ─── Authentication ──────────────────────────────────────────────────

class AdminLoginView(APIView):
    """
    POST /api/admin/login/

    Body: { "username": "...", "password": "..." }

    Response on success:
    {
        "access":  "<JWT access token>",
        "refresh": "<JWT refresh token>",
        "user": {
            "id": 1,
            "username": "admin",
            "role": "admin"
        }
    }

    Returns 403 if the user exists but is not role='admin'.
    Returns 401 if credentials are wrong.
    """
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = AdminLoginSerializer(data=request.data)
        if not serializer.is_valid():
            # Distinguish between auth failure (401) and permission denial (403)
            errors = serializer.errors
            detail = (errors.get('detail') or errors.get('non_field_errors', [''])[0])
            detail_str = str(detail[0]) if isinstance(detail, list) else str(detail)

            if 'Access denied' in detail_str or 'permission' in detail_str.lower():
                return Response({'detail': detail_str}, status=status.HTTP_403_FORBIDDEN)
            return Response({'detail': detail_str}, status=status.HTTP_401_UNAUTHORIZED)

        user = serializer.validated_data['user']
        
        # Audit Log
        try:
            from .models import AuditLog
            AuditLog.objects.create(
                user=user,
                action=AuditLog.ACTION_LOGIN,
                details=f"Admin {user.username} logged in via admin_backend."
            )
        except Exception:
            pass

        return Response({
            'access':  serializer.validated_data['access'],
            'refresh': serializer.validated_data['refresh'],
            'user': {
                'id':       user.id,
                'username': user.username,
                'email':    user.email,
                'role':     'admin',
                'is_staff': user.is_staff,
            },
        }, status=status.HTTP_200_OK)


# ─── Admin User Management ───────────────────────────────────────────

class AdminUserViewSet(viewsets.ModelViewSet):
    """
    GET    /api/admin/users/        — paginated list, supports ?search=
    POST   /api/admin/users/        — create new admin user
    GET    /api/admin/users/<id>/   — retrieve
    PATCH  /api/admin/users/<id>/   — partial update
    DELETE /api/admin/users/<id>/   — soft deactivate (sets is_active=False)

    All endpoints require: IsAuthenticated + IsAdminRole
    """
    permission_classes = [IsAuthenticated, IsAdminRole]
    queryset = AdminUser.objects.all().order_by('-date_joined')

    def get_serializer_class(self):
        if self.action == 'create':
            return AdminUserCreateSerializer
        if self.action in ('update', 'partial_update'):
            return AdminUserUpdateSerializer
        return AdminUserSerializer

    def get_queryset(self):
        qs = AdminUser.objects.all().order_by('-date_joined')
        search = self.request.query_params.get('search')
        if search:
            from django.db.models import Q
            qs = qs.filter(
                Q(username__icontains=search) |
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search) |
                Q(email__icontains=search)
            )
        return qs

    def destroy(self, request, *args, **kwargs):
        """Soft-delete: set is_active=False instead of deleting the record."""
        user = self.get_object()
        if user == request.user:
            return Response(
                {'detail': 'You cannot deactivate your own account.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user.is_active = False
        user.save()
        return Response(
            {'detail': f'Admin user "{user.username}" has been deactivated.'},
            status=status.HTTP_200_OK,
        )

    def list(self, request, *args, **kwargs):
        qs = self.get_queryset()
        page = self.paginate_queryset(qs)
        if page is not None:
            serializer = AdminUserSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = AdminUserSerializer(qs, many=True)
        return Response({'count': qs.count(), 'results': serializer.data})


# ─── System Settings ────────────────────────────────────────────────

class SystemSettingListView(APIView):
    """
    GET  /api/admin/settings/           — return filtered settings
    POST /api/admin/settings/           — upsert {key, value, category?, description?}
    DELETE /api/admin/settings/reset/   — reset a category to defaults
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        category = request.query_params.get('category')
        settings = SystemSetting.objects.all()
        if category:
            settings = settings.filter(category=category)
        serializer = SystemSettingSerializer(settings, many=True)
        return Response(serializer.data)

    def post(self, request):
        key = request.data.get('key')
        value = request.data.get('value')
        category = request.data.get('category', 'general')
        description = request.data.get('description', '')

        if not key or value is None:
            return Response(
                {'detail': "'key' and 'value' are required fields."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        obj, created = SystemSetting.objects.update_or_create(
            key=key,
            defaults={'value': str(value), 'category': category, 'description': description},
        )
        serializer = SystemSettingSerializer(obj)
        return Response(serializer.data, status=status.HTTP_200_OK if not created else status.HTTP_201_CREATED)


class ResetSettingsView(APIView):
    """
    POST /api/admin/settings/reset/
    
    Resets a specific category to its predefined defaults.
    """
    permission_classes = [IsAuthenticated, IsAdminRole]
    
    DEFAULTS = {
        'general': [
            ('company_name', 'ADMS Corp', 'Official company name'),
            ('timezone', 'UTC+7', 'Default system timezone'),
        ],
        'attendance': [
            ('late_threshold', '15', 'Minutes after which an employee is marked late'),
            ('work_start_time', '08:30', 'Standard work day start time'),
        ],
        'notification': [
            ('email_alerts', 'true', 'Enable email notifications for admins'),
        ],
        'security': [
            ('session_timeout', '60', 'Admin session expiry in minutes'),
        ]
    }

    def post(self, request):
        category = request.data.get('category')
        if not category or category not in self.DEFAULTS:
            return Response({'detail': 'Invalid or missing category.'}, status=status.HTTP_400_BAD_REQUEST)
        
        for key, value, desc in self.DEFAULTS[category]:
            SystemSetting.objects.update_or_create(
                key=key,
                defaults={'value': value, 'category': category, 'description': desc}
            )
            
        return Response({'status': f'Category {category} reset to defaults.'})


class SystemSettingDetailView(APIView):
    """
    GET    /api/admin/settings/<key>/  — get a single setting by key
    PATCH  /api/admin/settings/<key>/  — update value
    DELETE /api/admin/settings/<key>/  — delete the setting
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def _get_setting(self, key):
        try:
            return SystemSetting.objects.get(key=key)
        except SystemSetting.DoesNotExist:
            return None

    def get(self, request, key):
        obj = self._get_setting(key)
        if not obj:
            return Response({'detail': f"Setting '{key}' not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(SystemSettingSerializer(obj).data)

    def patch(self, request, key):
        obj = self._get_setting(key)
        if not obj:
            return Response({'detail': f"Setting '{key}' not found."}, status=status.HTTP_404_NOT_FOUND)
        serializer = SystemSettingSerializer(obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, key):
        obj = self._get_setting(key)
        if not obj:
            return Response({'detail': f"Setting '{key}' not found."}, status=status.HTTP_404_NOT_FOUND)
        obj.delete()
        return Response({'detail': f"Setting '{key}' deleted."}, status=status.HTTP_204_NO_CONTENT)


# ─── Dashboard Analytics ─────────────────────────────────────────────

class AdminDashboardAnalyticsView(APIView):
    """
    GET /api/admin/dashboard/

    Live dashboard analytics for HR data.
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        try:
            from accounts.models import Employee, Attendance, LeaveRequest, OvertimeRequest
            today = timezone.now().date()

            # 1. Total Employees
            total_employee = Employee.objects.filter(is_active=True).count()

            # 2. Present Today (Excluding Absent and Leave)
            present_today = Attendance.objects.filter(date=today).exclude(
                status__in=['Absent', 'ABSENT', 'LEAVE', 'Leave']
            ).count()

            # 3. On Leave Today (Approved requests active today)
            on_leave = LeaveRequest.objects.filter(
                start_date__lte=today,
                end_date__gte=today,
                status__in=['APPROVED', 'Approved']
            ).count()

            # 4. Late Employees Today
            late = Attendance.objects.filter(
                date=today,
                status__in=['Late', 'LATE']
            ).count()

            # 5. Pending Requests (Leave + Overtime)
            pending = (
                LeaveRequest.objects.filter(status__in=['PENDING', 'Pending']).count() +
                OvertimeRequest.objects.filter(status__in=['PENDING', 'Pending']).count()
            )

            return Response({
                'total_employees': total_employee,
                'present_today': present_today,
                'on_leave': on_leave,
                'late_today': late,
                'pending_requests': pending
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {'detail': f'Analytics collection failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class AdminMonthlyAttendanceTrendView(APIView):
    """
    GET /api/admin/monthly-attendance/

    Rolling 12-month attendance trend for line graphs.
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        try:
            import calendar
            from accounts.models import Attendance
            today = timezone.now().date()
            
            data = []
            # Calculate exactly the last 12 months (indices 0 to 11)
            for i in range(11, -1, -1):
                year = today.year
                month = today.month - i
                
                # Handle year transitions correctly
                while month <= 0:
                    month += 12
                    year -= 1
                    
                # Count 'Present' and 'Late' equivalents
                count = Attendance.objects.filter(
                    date__year=year,
                    date__month=month,
                    status__in=['Present', 'PRESENT', 'Late', 'LATE']
                ).count()
                
                data.append({
                    'month': calendar.month_abbr[month],
                    'attendance_count': count
                })
                
            return Response(data, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {'detail': f'Trend data failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class AdminLeaveDistributionView(APIView):
    """
    GET /api/admin/leave-distribution/

    Grouped counts of approved leave requests for pie charts.
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        try:
            from accounts.models import LeaveRequest
            
            # Categories for the pie chart
            categories = [
                {'label': 'Annual',   'db_type': LeaveRequest.TYPE_ANNUAL},
                {'label': 'Sick',     'db_type': LeaveRequest.TYPE_SICK},
                {'label': 'Unpaid',   'db_type': LeaveRequest.TYPE_UNPAID},
                {'label': 'Maternity','db_type': LeaveRequest.TYPE_MATERNITY},
            ]
            
            data = []
            
            # Count the specific requested types
            for cat in categories:
                count = LeaveRequest.objects.filter(
                    status__in=['APPROVED', 'Approved'],
                    leave_type=cat['db_type']
                ).count()
                data.append({'type': cat['label'], 'count': count})
            
            # Group all other types into 'Other'
            known_types = [cat['db_type'] for cat in categories]
            others_count = LeaveRequest.objects.filter(
                status__in=['APPROVED', 'Approved']
            ).exclude(leave_type__in=known_types).count()
            
            # Add known 'Other' type too
            others_count += LeaveRequest.objects.filter(
                status__in=['APPROVED', 'Approved'],
                leave_type=LeaveRequest.TYPE_OTHER
            ).count()
            
            data.append({'type': 'Other', 'count': others_count})
            
            return Response(data, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {'detail': f'Leave distribution compilation failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class AdminLiveAttendanceView(APIView):
    """
    GET /api/admin/live-attendance/

    Live attendance records for today.
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        try:
            from accounts.models import Attendance
            today = timezone.now().date()
            
            # Fetch today's records with employee data
            queryset = Attendance.objects.filter(date=today).select_related(
                'employee__user'
            ).order_by('-check_in_time')
            
            data = []
            for att in queryset:
                data.append({
                    'employee':    att.employee.user.get_full_name() or att.employee.user.username,
                    'id':          att.employee.employee_id,
                    'department':  att.employee.department,
                    'status':      att.status.capitalize(), # Consistent Title Case
                    'time_in':     att.check_in_time.strftime('%H:%M') if att.check_in_time else None,
                    'time_out':    att.check_out_time.strftime('%H:%M') if att.check_out_time else None,
                })
            
            return Response(data, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {'detail': f'Live feed failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class AdminQRDashboardView(APIView):
    """
    GET /api/admin/qr-dashboard/

    QR session analytics for the dashboard.
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        try:
            from accounts.models import QRSession, Attendance
            from django.db.models import Avg, F
            today = timezone.now().date()
            
            # 1. Total Sessions
            total_sessions = QRSession.objects.count()
            
            # 2. Today's Scans via QR
            today_scans = Attendance.objects.filter(
                date=today, 
                marked_via='QR'
            ).count()
            
            # 3. Average Session Duration (configured expiry time)
            # Standard calculation: average of (expires_at - created_at)
            avg_duration = QRSession.objects.aggregate(
                avg_time=Avg(F('expires_at') - F('created_at'))
            )['avg_time']
            
            # Format duration to minutes or return 0
            avg_duration_min = round(avg_duration.total_seconds() / 60, 1) if avg_duration else 0
            
            # 4. Recent Sessions
            recent_sessions = QRSession.objects.all().order_by('-created_at')[:5]
            recent_data = [{
                'id': s.id,
                'type': s.session_type,
                'created_at': s.created_at,
                'is_active': s.is_active
            } for s in recent_sessions]
            
            return Response({
                "total_sessions": total_sessions,
                "today_scans":    today_scans,
                "avg_duration":   f"{avg_duration_min} min",
                "recent_sessions": recent_data,
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {'detail': f'QR analytics failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


# ─── Reports (read-only aggregate from HR data) ──────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminRole])
def admin_reports_view(request):
    """
    GET /api/admin/reports/

    Aggregates HR attendance and leave data for admin reporting.
    Read-only — does not modify any HR data.
    """
    # Import HR models only here — keeps admin_backend loosely coupled
    try:
        from accounts.models import Employee, Attendance, LeaveRequest
        today = timezone.now().date()

        total_employees = Employee.objects.count()
        active_employees = Employee.objects.filter(is_active=True).count()

        present_today = Attendance.objects.filter(date=today, status='Present').count()
        absent_today  = Attendance.objects.filter(date=today, status='Absent').count()
        late_today    = Attendance.objects.filter(date=today, status='Late').count()

        total_checked_in = present_today + absent_today + late_today
        avg_attendance = round(
            (present_today / total_checked_in * 100) if total_checked_in > 0 else 0, 1
        )

        pending_leave  = LeaveRequest.objects.filter(status='Pending').count()
        approved_leave = LeaveRequest.objects.filter(status='Approved').count()
        rejected_leave = LeaveRequest.objects.filter(status='Rejected').count()

        data = {
            'total_employees':       total_employees,
            'active_employees':      active_employees,
            'avg_attendance_rate':   avg_attendance,
            'present_today':         present_today,
            'absent_today':          absent_today,
            'late_today':            late_today,
            'pending_leave_requests':  pending_leave,
            'approved_leave_requests': approved_leave,
            'rejected_leave_requests': rejected_leave,
            'total_leave_requests':    pending_leave + approved_leave + rejected_leave,
        }
        serializer = ReportsOverviewSerializer(data)
        return Response(serializer.data)

    except Exception as e:
        return Response(
            {'detail': f'Could not aggregate reports: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


# ─── Role Assignment ─────────────────────────────────────────────────

# ─── Audit Logs ──────────────────────────────────────────────────────

class AdminAuditLogView(APIView):
    """
    GET /api/admin/audit-logs/

    Returns paginated audit log entries with optional search.
    Query params: ?search=<term>&page=<n>&page_size=<n>
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        try:
            from .models import AuditLog
            from django.core.paginator import Paginator

            qs = AuditLog.objects.select_related('user').all()

            search = request.query_params.get('search', '').strip()
            if search:
                from django.db.models import Q
                qs = qs.filter(
                    Q(action__icontains=search) |
                    Q(details__icontains=search) |
                    Q(user__username__icontains=search) |
                    Q(target__icontains=search)
                )

            page_size = int(request.query_params.get('page_size', 20))
            page_num  = int(request.query_params.get('page', 1))
            paginator = Paginator(qs, page_size)
            page_obj  = paginator.get_page(page_num)

            data = [
                {
                    'id':         log.id,
                    'user':       log.user.username,
                    'action':     log.action,
                    'target':     log.target,
                    'details':    log.details,
                    'ip_address': log.ip_address,
                    'created_at': log.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                }
                for log in page_obj
            ]

            return Response({
                'count':    paginator.count,
                'pages':    paginator.num_pages,
                'page':     page_num,
                'results':  data,
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {'detail': f'Audit log fetch failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class AdminAuditLogStatsView(APIView):
    """
    GET /api/admin/audit-logs/stats/

    Returns aggregate counts of audit log actions.
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        try:
            from .models import AuditLog
            from django.db.models import Count

            total = AuditLog.objects.count()
            by_action = (
                AuditLog.objects
                .values('action')
                .annotate(count=Count('id'))
                .order_by('-count')
            )

            return Response({
                'total': total,
                'by_action': list(by_action),
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {'detail': f'Audit stats failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


# ─── Audit Log Export ────────────────────────────────────────────────

class AdminAuditLogExportView(APIView):
    """
    GET /api/admin/audit-logs/export/
    Streams a CSV of all AuditLog records. Optional: ?search=<term>
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        try:
            from .models import AuditLog
            from django.db.models import Q

            qs = AuditLog.objects.select_related('user').all()
            search = request.query_params.get('search', '').strip()
            if search:
                qs = qs.filter(
                    Q(action__icontains=search) |
                    Q(details__icontains=search) |
                    Q(user__username__icontains=search) |
                    Q(target__icontains=search)
                )

            response = HttpResponse(content_type='text/csv')
            response['Content-Disposition'] = 'attachment; filename="admin_audit_logs.csv"'
            response['Access-Control-Expose-Headers'] = 'Content-Disposition'
            writer = csv.writer(response)
            writer.writerow(['ID', 'User', 'Action', 'Target', 'Details', 'IP Address', 'Timestamp'])
            for log in qs:
                writer.writerow([
                    log.id, log.user.username, log.action, log.target,
                    log.details, log.ip_address or '',
                    log.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                ])
            return response
        except Exception as e:
            return HttpResponse(f'Export failed: {str(e)}', status=500)


# ─── Role Assignment ─────────────────────────────────────────────────


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsAdminRole])
def assign_role_view(request):
    """
    POST /api/admin/users/<id>/assign-role/

    Body: { "user_id": 1, "role": "admin" }

    Assigns or updates the role of an existing AdminUser.
    Only 'admin' role accepted in this system.
    """
    user_id = request.data.get('user_id')
    new_role = request.data.get('role', '').lower()

    if new_role != 'admin':
        return Response(
            {'detail': "Only 'admin' role is supported in this system."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        user = AdminUser.objects.get(pk=user_id)
    except AdminUser.DoesNotExist:
        return Response(
            {'detail': f'Admin user with id={user_id} not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    role = request.data.get('role')
    if role not in ['Super Admin', 'Admin']:
        return Response({'detail': 'Invalid role specified.'}, status=status.HTTP_400_BAD_REQUEST)

    user.role = role
    user.save()

    return Response({
        'detail': f'Role {role} assigned to {user.username}.',
        'user': AdminUserSerializer(user).data,
    })


# ─── Global Search ───────────────────────────────────────────────────

class AdminGlobalSearchView(APIView):
    """
    GET /api/admin/search/?q=
    Searches across employees, attendance, leave, and audit models by name/id/department.
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        query = request.query_params.get('q', '').strip()
        if not query:
            return Response({'employees': [], 'attendance': [], 'leave': [], 'audit': []})

        from accounts.models import Employee, Attendance, LeaveRequest
        from .models import AuditLog
        from django.db.models import Q

        # Employees (name, employee_id, department)
        emps = Employee.objects.select_related('user').filter(
            Q(user__first_name__icontains=query) |
            Q(user__last_name__icontains=query) |
            Q(user__username__icontains=query) |
            Q(employee_id__icontains=query) |
            Q(department__icontains=query)
        )[:10]

        # Attendance (employee name, id, dept)
        atts = Attendance.objects.select_related('employee__user').filter(
            Q(employee__user__first_name__icontains=query) |
            Q(employee__user__last_name__icontains=query) |
            Q(employee__employee_id__icontains=query) |
            Q(employee__department__icontains=query)
        ).order_by('-date')[:10]

        # Leaves (employee name, id, dept)
        leaves = LeaveRequest.objects.select_related('employee__user').filter(
            Q(employee__user__first_name__icontains=query) |
            Q(employee__user__last_name__icontains=query) |
            Q(employee__employee_id__icontains=query) |
            Q(employee__department__icontains=query)
        ).order_by('-created_at')[:10]

        # Audit (user name/id, no dept on admin usually but map what exists)
        audits = AuditLog.objects.select_related('user').filter(
            Q(user__username__icontains=query) |
            Q(user__first_name__icontains=query) |
            Q(target__icontains=query) |
            Q(action__icontains=query)
        ).order_by('-created_at')[:10]

        # Serialize results down to essentials for dropdown
        return Response({
            'employees': [{
                'id': e.id, 'name': e.user.get_full_name() or e.user.username,
                'employee_id': e.employee_id, 'department': e.department, 'type': 'Employee'
            } for e in emps],
            'attendance': [{
                'id': a.id, 'name': a.employee.user.get_full_name() or a.employee.user.username,
                'date': str(a.date), 'status': a.status, 'type': 'Attendance'
            } for a in atts],
            'leave': [{
                'id': l.id, 'name': l.employee.user.get_full_name() or l.employee.user.username,
                'leave_type': l.leave_type, 'status': l.status, 'type': 'Leave'
            } for l in leaves],
            'audit': [{
                'id': ad.id, 'name': ad.user.username,
                'action': ad.action, 'target': ad.target, 'type': 'Audit'
            } for ad in audits],
        })
