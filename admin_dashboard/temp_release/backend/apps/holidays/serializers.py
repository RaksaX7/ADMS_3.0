"""
Holiday serializers.
"""
from rest_framework import serializers


class HolidaySerializer(serializers.Serializer):
    """Holiday serializer."""
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(max_length=200)
    date = serializers.DateField()
    type = serializers.ChoiceField(choices=['Public', 'Company'])
    description = serializers.CharField(allow_blank=True, required=False)
    created_at = serializers.CharField(read_only=True)
    updated_at = serializers.CharField(read_only=True)


class HolidayCreateUpdateSerializer(serializers.Serializer):
    """Holiday create/update serializer."""
    name = serializers.CharField(max_length=200)
    date = serializers.DateField()
    type = serializers.ChoiceField(choices=['Public', 'Company'], default='Public')
    description = serializers.CharField(allow_blank=True, required=False)
