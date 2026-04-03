"""
Notification serializers.
"""
from rest_framework import serializers


class NotificationSerializer(serializers.Serializer):
    """Notification serializer."""
    id = serializers.IntegerField(read_only=True)
    recipient_id = serializers.IntegerField(read_only=True)
    message = serializers.CharField()
    notif_type = serializers.ChoiceField(choices=[
        'leave', 'attendance', 'report', 'shift', 'system'
    ])
    is_unread = serializers.BooleanField(read_only=True)
    created_at = serializers.CharField(read_only=True)
