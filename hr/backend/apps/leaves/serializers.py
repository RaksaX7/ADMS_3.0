"""
Leave request serializers.
"""
from rest_framework import serializers


class LeaveRequestSerializer(serializers.Serializer):
    """Leave request serializer."""
    id = serializers.IntegerField(read_only=True)
    employee_id = serializers.IntegerField()
    employee_name = serializers.CharField(read_only=True)
    employee_dept = serializers.CharField(read_only=True)
    employee_avatar = serializers.CharField(read_only=True)
    leave_type = serializers.ChoiceField(choices=[
        'Annual Leave', 'Sick Leave', 'Personal Leave',
        'Maternity Leave', 'Unpaid Leave'
    ])
    from_date = serializers.DateField()
    to_date = serializers.DateField()
    days = serializers.IntegerField(read_only=True)
    reason = serializers.CharField()
    status = serializers.CharField(read_only=True)
    reviewed_by = serializers.CharField(read_only=True, allow_null=True)
    reviewed_at = serializers.CharField(read_only=True, allow_null=True)
    created_at = serializers.CharField(read_only=True)
    updated_at = serializers.CharField(read_only=True)


class LeaveRequestCreateSerializer(serializers.Serializer):
    """Leave request create serializer."""
    employee_id = serializers.IntegerField()
    employee_name = serializers.CharField()
    employee_dept = serializers.CharField()
    employee_avatar = serializers.CharField()
    leave_type = serializers.ChoiceField(choices=[
        'Annual Leave', 'Sick Leave', 'Personal Leave',
        'Maternity Leave', 'Unpaid Leave'
    ])
    from_date = serializers.DateField()
    to_date = serializers.DateField()
    reason = serializers.CharField()
    
    def validate(self, data):
        # Auto-calculate days
        from_date = data['from_date']
        to_date = data['to_date']
        
        if from_date > to_date:
            raise serializers.ValidationError({"from_date": "Start date must be before end date."})
        
        delta = (to_date - from_date).days + 1
        data['days'] = max(delta, 1)
        data['status'] = 'Pending'
        
        return data
