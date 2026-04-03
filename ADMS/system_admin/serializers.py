from rest_framework import serializers
from django.contrib.auth.models import User
from accounts.models import Employee, Attendance, LeaveRequest

class UserAdminSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()
    employee_id = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()
    department = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email', 'is_staff', 'is_active', 'role', 'employee_id', 'status', 'department']

    def get_role(self, obj):
        try:
            return obj.employee.get_role_display()
        except:
            return "Admin" if obj.is_staff else "Unknown"

    def get_employee_id(self, obj):
        try:
            return obj.employee.employee_id
        except:
            return None

    def get_status(self, obj):
        if not obj.is_active:
            return "Inactive"
        try:
            return "Active" if obj.employee.is_active else "Inactive"
        except:
            return "Active"
            
    def get_department(self, obj):
        try:
            return obj.employee.department
        except:
            return "Administration"

class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'email', 'is_staff', 'is_active']
