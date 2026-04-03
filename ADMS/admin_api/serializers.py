from rest_framework import serializers
from accounts.models import Employee, Attendance, LeaveRequest, OvertimeRequest, Holiday

from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password

class EmployeeAdminSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', required=False)
    email = serializers.EmailField(source='user.email', required=False)
    first_name = serializers.CharField(source='user.first_name', required=False)
    last_name = serializers.CharField(source='user.last_name', required=False)
    password = serializers.CharField(write_only=True, required=False)
    
    class Meta:
        model = Employee
        fields = [
            'id', 'employee_id', 'username', 'email', 'first_name', 'last_name', 
            'password', 'role', 'department', 'dob', 'address', 'phone', 'is_active'
        ]

    def create(self, validated_data):
        user_data = validated_data.pop('user', {})
        password = validated_data.pop('password', None)
        
        # Create User
        if not user_data.get('username'):
            user_data['username'] = validated_data.get('employee_id')
            
        user = User.objects.create(**user_data)
        if password:
            user.set_password(password)
            user.save()
            
        # Create Employee
        employee = Employee.objects.create(user=user, **validated_data)
        return employee

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        password = validated_data.pop('password', None)
        
        # Update User
        user = instance.user
        for attr, value in user_data.items():
            setattr(user, attr, value)
        if password:
            user.set_password(password)
        user.save()
        
        # Update Employee
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        return instance

class HolidayAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = Holiday
        fields = '__all__'

from admin_backend.models import AuditLog

class AuditLogSerializer(serializers.ModelSerializer):
    admin_name = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = AuditLog
        fields = ['id', 'admin_name', 'action', 'target', 'details', 'ip_address', 'created_at']

class AttendanceAdminSerializer(serializers.ModelSerializer):
    employee_name = serializers.SerializerMethodField()
    date = serializers.DateField(format='%Y-%m-%d', input_formats=['%Y-%m-%d'])

    class Meta:
        model = Attendance
        fields = ['id', 'employee', 'employee_name', 'date', 'check_in_time', 'check_out_time', 'status']

    def get_employee_name(self, obj):
        return f"{obj.employee.user.first_name} {obj.employee.user.last_name}"

class LeaveAdminSerializer(serializers.ModelSerializer):
    employee_name = serializers.SerializerMethodField()

    class Meta:
        model = LeaveRequest
        fields = ['id', 'employee', 'employee_name', 'leave_type', 'start_date', 'end_date', 'duration', 'status']

    def get_employee_name(self, obj):
        return f"{obj.employee.user.first_name} {obj.employee.user.last_name}"

class OvertimeAdminSerializer(serializers.ModelSerializer):
    employee_name = serializers.SerializerMethodField()

    class Meta:
        model = OvertimeRequest
        fields = ['id', 'employee', 'employee_name', 'date', 'hours', 'reason', 'status']

    def get_employee_name(self, obj):
        return f"{obj.employee.user.first_name} {obj.employee.user.last_name}"
