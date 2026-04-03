"""
Audit log serializers.
"""
from rest_framework import serializers


class AuditLogSerializer(serializers.Serializer):
    """Audit log serializer."""
    id = serializers.IntegerField(read_only=True)
    user = serializers.CharField()
    action = serializers.CharField()
    log_type = serializers.ChoiceField(choices=[
        'Leave', 'Attendance', 'Employee', 'Shift',
        'Report', 'Holiday', 'System'
    ])
    timestamp = serializers.CharField(read_only=True)
    ip_address = serializers.CharField(required=False, allow_null=True)
    extra_data = serializers.DictField(required=False)
