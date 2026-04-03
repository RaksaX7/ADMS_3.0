"""
admin_backend/serializers.py

Serializers for the standalone admin backend:
- AdminLoginSerializer   : validates credentials + enforces role='admin'
- AdminUserSerializer    : read serializer for AdminUser
- AdminUserCreateSerializer : write serializer for creating new admin users
- AdminUserUpdateSerializer : partial-update serializer
- SystemSettingSerializer   : for the settings CRUD endpoint
- ReportsSerializer         : aggregate stats for the reports endpoint
"""

from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .models import AdminUser, SystemSetting


# ─── Auth ────────────────────────────────────────────────────────────

class AdminLoginSerializer(serializers.Serializer):
    """
    Validates credentials and enforces that only role='admin' users
    receive a JWT pair.  All other users receive a 403.
    """
    username = serializers.CharField(write_only=True)
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})

    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')

        # 1. Authenticate against Django's auth backend
        user = authenticate(username=username, password=password)
        if not user:
            raise serializers.ValidationError(
                {'detail': 'Invalid username or password.'},
                code='authentication_failed',
            )

        if not user.is_active:
            raise serializers.ValidationError(
                {'detail': 'This account has been deactivated.'},
                code='account_inactive',
            )

        # 2. Enforce admin-only access
        role = getattr(user, 'role', None)
        if role != 'admin':
            # Also check via HR Employee profile
            is_admin_via_employee = False
            try:
                is_admin_via_employee = user.employee.role == 'ADMIN'
            except Exception:
                pass

            if not is_admin_via_employee:
                raise serializers.ValidationError(
                    {'detail': 'Access denied. Only admin users can log in here.'},
                    code='permission_denied',
                )

        # 3. Generate JWT pair
        refresh = RefreshToken.for_user(user)
        # Embed extra claims
        refresh['username'] = user.username
        refresh['role'] = 'admin'
        refresh['is_staff'] = user.is_staff

        attrs['user'] = user
        attrs['access'] = str(refresh.access_token)
        attrs['refresh'] = str(refresh)
        return attrs


# ─── AdminUser ────────────────────────────────────────────────────────

class AdminUserSerializer(serializers.ModelSerializer):
    """Read serializer — returned after login and in user list/detail."""

    class Meta:
        model = AdminUser
        fields = [
            'id', 'username', 'first_name', 'last_name',
            'email', 'role', 'is_active', 'date_joined',
        ]
        read_only_fields = ['id', 'date_joined']


class AdminUserCreateSerializer(serializers.ModelSerializer):
    """Write serializer for POST /api/admin/users/"""
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = AdminUser
        fields = [
            'username', 'password', 'first_name', 'last_name', 'email', 'role',
        ]

    def validate_role(self, value):
        if value != 'admin':
            raise serializers.ValidationError(
                "Only 'admin' role is allowed in this system."
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = AdminUser(**validated_data)
        user.set_password(password)
        user.is_staff = True   # admin users should have staff flag
        user.save()
        return user


class AdminUserUpdateSerializer(serializers.ModelSerializer):
    """Partial-update serializer for PATCH /api/admin/users/<id>/"""

    class Meta:
        model = AdminUser
        fields = ['first_name', 'last_name', 'email', 'role', 'is_active']

    def validate_role(self, value):
        if value != 'admin':
            raise serializers.ValidationError(
                "Only 'admin' role is allowed in this system."
            )
        return value


# ─── System Settings ────────────────────────────────────────────────

class SystemSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SystemSetting
        fields = ['id', 'key', 'value', 'description', 'updated_at']
        read_only_fields = ['id', 'updated_at']


# ─── Reports (read-only aggregate) ──────────────────────────────────

class ReportsOverviewSerializer(serializers.Serializer):
    """
    Aggregate stats returned by GET /api/admin/reports/
    Sourced from the main HR accounts models.
    """
    total_employees = serializers.IntegerField()
    active_employees = serializers.IntegerField()
    avg_attendance_rate = serializers.FloatField()
    pending_leave_requests = serializers.IntegerField()
    approved_leave_requests = serializers.IntegerField()
    rejected_leave_requests = serializers.IntegerField()
    total_leave_requests = serializers.IntegerField()
    present_today = serializers.IntegerField()
    absent_today = serializers.IntegerField()
    late_today = serializers.IntegerField()
