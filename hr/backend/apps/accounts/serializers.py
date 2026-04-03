"""
Serializers for authentication and user profile.
"""
from rest_framework import serializers


class UserSerializer(serializers.Serializer):
    """User profile serializer."""
    id = serializers.IntegerField(read_only=True)
    username = serializers.CharField()
    email = serializers.EmailField()
    full_name = serializers.CharField()
    job_title = serializers.CharField()
    phone = serializers.CharField(required=False, allow_blank=True)
    avatar_initials = serializers.CharField(read_only=True)


class LoginSerializer(serializers.Serializer):
    """Login serializer."""
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)


class ProfileUpdateSerializer(serializers.Serializer):
    """Profile update serializer."""
    full_name = serializers.CharField(required=False)
    email = serializers.EmailField(required=False)
    phone = serializers.CharField(required=False, allow_blank=True)
    job_title = serializers.CharField(required=False)


class NotificationPrefsSerializer(serializers.Serializer):
    """Notification preferences serializer."""
    new_leave_request = serializers.BooleanField(required=False)
    leave_approved = serializers.BooleanField(required=False)
    leave_rejected = serializers.BooleanField(required=False)
    attendance_alert = serializers.BooleanField(required=False)
    shift_change = serializers.BooleanField(required=False)
    system_updates = serializers.BooleanField(required=False)


class AppearanceSerializer(serializers.Serializer):
    """Appearance settings serializer."""
    date_format = serializers.CharField(required=False)
    time_format = serializers.CharField(required=False)
    language = serializers.CharField(required=False)
    compact_mode = serializers.BooleanField(required=False)


class SecuritySerializer(serializers.Serializer):
    """Security settings serializer."""
    two_factor_enabled = serializers.BooleanField(required=False)
    login_notifications = serializers.BooleanField(required=False)
    session_timeout = serializers.BooleanField(required=False)
    audit_trail_enabled = serializers.BooleanField(required=False)


class ChangePasswordSerializer(serializers.Serializer):
    """Change password serializer."""
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)
    
    def validate(self, data):
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return data


class CompanySettingsSerializer(serializers.Serializer):
    """Company settings serializer."""
    company_name = serializers.CharField()
    work_start_time = serializers.CharField()
    work_end_time = serializers.CharField()
    late_threshold_minutes = serializers.IntegerField()
