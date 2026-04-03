"""
Attendance serializers.
"""
from rest_framework import serializers


class AttendanceRecordSerializer(serializers.Serializer):
    """Attendance record serializer."""
    id = serializers.IntegerField(read_only=True)
    employee_id = serializers.IntegerField()
    employee_name = serializers.CharField(read_only=True)
    employee_dept = serializers.CharField(read_only=True)
    date = serializers.DateField()
    check_in = serializers.CharField(allow_blank=True)
    check_out = serializers.CharField(allow_blank=True)
    work_hours = serializers.CharField(allow_blank=True)
    status = serializers.ChoiceField(choices=['Present', 'Late', 'Absent', 'Leave'])
    note = serializers.CharField(allow_blank=True, required=False)
    created_at = serializers.CharField(read_only=True)
    updated_at = serializers.CharField(read_only=True)


class AttendanceCreateUpdateSerializer(serializers.Serializer):
    """Attendance create/update serializer."""
    employee_id = serializers.IntegerField()
    employee_name = serializers.CharField()
    employee_dept = serializers.CharField()
    date = serializers.DateField()
    check_in = serializers.CharField(allow_blank=True)
    check_out = serializers.CharField(allow_blank=True)
    work_hours = serializers.CharField(allow_blank=True)
    status = serializers.ChoiceField(choices=['Present', 'Late', 'Absent', 'Leave'])
    note = serializers.CharField(allow_blank=True, required=False)
