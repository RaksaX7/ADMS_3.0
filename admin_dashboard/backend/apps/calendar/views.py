"""
Calendar views for team and personal calendar.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .data_store import calendar_store


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def team_calendar(request):
    """
    Get team calendar data for managers.
    Includes attendance, leaves, and shifts.
    """
    team_ids_param = request.query_params.get('team_ids', '')
    team_ids = [int(x) for x in team_ids_param.split(',') if x.strip().isdigit()] if team_ids_param else None
    
    events = calendar_store.get_team_calendar(team_ids)
    return Response({'events': events})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def personal_calendar(request):
    """
    Get personal calendar data for employees.
    Includes attendance, leaves, and holidays.
    """
    employee_id = request.query_params.get('employee_id')
    
    if not employee_id:
        return Response(
            {"detail": "employee_id is required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    events = calendar_store.get_personal_calendar(int(employee_id))
    return Response({'events': events})
