"""
Shift serializers.
"""
from rest_framework import serializers


class ShiftSerializer(serializers.Serializer):
    """Shift serializer."""
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(max_length=100)
    start_time = serializers.CharField()
    end_time = serializers.CharField()
    color = serializers.CharField(max_length=9)
    days = serializers.ListField(child=serializers.CharField())
    assigned_count = serializers.IntegerField(read_only=True)
    created_at = serializers.CharField(read_only=True)


class ShiftCreateUpdateSerializer(serializers.Serializer):
    """Shift create/update serializer."""
    name = serializers.CharField(max_length=100)
    start_time = serializers.CharField()
    end_time = serializers.CharField()
    color = serializers.CharField(max_length=9, default='#22d3ee')
    days = serializers.ListField(child=serializers.CharField())


class ShiftAssignSerializer(serializers.Serializer):
    """Shift assignment serializer."""
    employee_ids = serializers.ListField(child=serializers.IntegerField())
