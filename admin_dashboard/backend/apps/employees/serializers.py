"""
Employee serializers.
"""
from rest_framework import serializers


class EmployeeSerializer(serializers.Serializer):
    """Employee list/detail serializer."""
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    dept = serializers.ChoiceField(choices=[
        'Engineering', 'Marketing', 'HR', 'Finance', 'Operations', 'Sales'
    ])
    position = serializers.CharField(max_length=100)
    status = serializers.ChoiceField(
        choices=['Active', 'Inactive', 'On Leave'],
        default='Active'
    )
    leave_balance = serializers.IntegerField(default=20)
    join_date = serializers.DateField()
    avatar = serializers.CharField(max_length=4, read_only=True)
    created_at = serializers.CharField(read_only=True)
    updated_at = serializers.CharField(read_only=True)


class EmployeeCreateUpdateSerializer(serializers.Serializer):
    """Employee create/update serializer."""
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    dept = serializers.ChoiceField(choices=[
        'Engineering', 'Marketing', 'HR', 'Finance', 'Operations', 'Sales'
    ])
    position = serializers.CharField(max_length=100)
    status = serializers.ChoiceField(
        choices=['Active', 'Inactive', 'On Leave'],
        default='Active',
        required=False
    )
    leave_balance = serializers.IntegerField(default=20, required=False)
    join_date = serializers.DateField()
