from rest_framework import serializers
from django.contrib.auth.models import User
from accounts.models import Employee, Attendance, LeaveRequest, OvertimeRequest, Shift, ShiftAssignment, Notification, Holiday
from django.contrib.admin.models import LogEntry

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email']

class EmployeeSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    full_name = serializers.CharField(source='user.get_full_name', read_only=True)
    avatar_initials = serializers.SerializerMethodField()

    class Meta:
        model = Employee
        fields = ['id', 'user', 'employee_id', 'department', 'role', 'is_active', 'leave_balance', 'sick_leave_balance', 'join_date', 'full_name', 'avatar_initials']

    def get_avatar_initials(self, obj):
        first = obj.user.first_name[0] if obj.user.first_name else ""
        last = obj.user.last_name[0] if obj.user.last_name else ""
        return (first + last).upper() or obj.user.username[:2].upper()

class AttendanceSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.user.get_full_name', read_only=True)
    time = serializers.TimeField(source='check_in_time', read_only=True)
    
    class Meta:
        model = Attendance
        fields = [
            'id', 'employee', 'employee_name', 'date', 
            'check_in_time', 'check_out_time', 'work_hours', 
            'break_out_time', 'break_in_time', 'break_time',
            'is_late', 'is_early_leave', 'status', 'marked_via', 'time'
        ]

class LeaveRequestSerializer(serializers.ModelSerializer):
    employee_name = serializers.SerializerMethodField()
    duration = serializers.ReadOnlyField()

    class Meta:
        model = LeaveRequest
        fields = ['id', 'employee', 'employee_name', 'leave_type', 'start_date', 'end_date', 'reason', 'status', 'duration', 'created_at']

    def get_employee_name(self, obj):
        return obj.employee.user.get_full_name() or obj.employee.user.username

class OvertimeRequestSerializer(serializers.ModelSerializer):
    employee_name = serializers.SerializerMethodField()

    class Meta:
        model = OvertimeRequest
        fields = ['id', 'employee', 'employee_name', 'date', 'hours', 'reason', 'status', 'created_at']

    def get_employee_name(self, obj):
        return obj.employee.user.get_full_name() or obj.employee.user.username

class ShiftSerializer(serializers.ModelSerializer):
    assigned_count = serializers.SerializerMethodField()

    class Meta:
        model = Shift
        fields = ['id', 'name', 'start_time', 'end_time', 'break_time', 'color', 'days', 'assigned_count']

    def get_assigned_count(self, obj):
        return obj.assignments.filter(is_active=True).count()

class HolidaySerializer(serializers.ModelSerializer):
    class Meta:
        model = Holiday
        fields = ['id', 'name', 'date', 'holiday_type', 'description']

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'recipient', 'message', 'notif_type', 'is_read', 'created_at']

class AuditLogSerializer(serializers.ModelSerializer):
    user = serializers.CharField(source='user.get_full_name', read_only=True)
    type = serializers.SerializerMethodField()
    action = serializers.CharField(source='change_message')
    time = serializers.DateTimeField(source='action_time', format='%b %d, %Y %H:%M')

    class Meta:
        model = LogEntry
        fields = ['id', 'user', 'type', 'action', 'time']

    def get_type(self, obj):
        if 'Leave' in obj.change_message: return 'Leave'
        if 'Attendance' in obj.change_message: return 'Attendance'
        if 'Employee' in obj.change_message: return 'Employee'
        if 'Login' in obj.change_message: return 'Login'
        return 'System'
