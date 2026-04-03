"""
Holiday views.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .data_store import holiday_store
from .serializers import HolidaySerializer, HolidayCreateUpdateSerializer
from apps.audit.data_store import audit_store


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def holiday_list_create(request):
    """
    List all holidays or create new holiday.
    """
    if request.method == 'GET':
        # Get query parameters
        year = request.query_params.get('year', '')
        month = request.query_params.get('month', '')
        holiday_type = request.query_params.get('holiday_type', '')
        
        # Filter holidays
        holidays = holiday_store.filter(
            year=year,
            month=month,
            holiday_type=holiday_type
        )
        
        serializer = HolidaySerializer(
            [h.__dict__ for h in holidays],
            many=True
        )
        return Response(serializer.data)
    
    elif request.method == 'POST':
        serializer = HolidayCreateUpdateSerializer(data=request.data)
        if serializer.is_valid():
            holiday = holiday_store.create(serializer.validated_data)
            
            # Log audit
            audit_store.create({
                'user': 'Admin',
                'action': f'Added holiday: {holiday.name} ({holiday.date})',
                'log_type': 'Holiday',
            })
            
            return Response(
                HolidaySerializer(holiday.__dict__).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def holiday_detail(request, pk):
    """
    Retrieve, update, or delete a holiday.
    """
    holiday = holiday_store.get(pk)
    
    if not holiday:
        return Response(
            {"detail": "Holiday not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        serializer = HolidaySerializer(holiday.__dict__)
        return Response(serializer.data)
    
    elif request.method in ['PUT', 'PATCH']:
        partial = request.method == 'PATCH'
        serializer = HolidayCreateUpdateSerializer(
            data=request.data,
            partial=partial
        )
        
        if serializer.is_valid():
            holiday_store.update(pk, serializer.validated_data)
            updated_holiday = holiday_store.get(pk)
            
            # Log audit
            audit_store.create({
                'user': 'Admin',
                'action': f'Updated holiday: {updated_holiday.name}',
                'log_type': 'Holiday',
            })
            
            return Response(HolidaySerializer(updated_holiday.__dict__).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        holiday_store.delete(pk)
        
        audit_store.create({
            'user': 'Admin',
            'action': f'Deleted holiday: {holiday.name}',
            'log_type': 'Holiday',
        })
        
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def holidays_by_month(request):
    """
    Get holidays for a specific month.
    """
    year = request.query_params.get('year', '2026')
    month = request.query_params.get('month', '3')
    
    data = holiday_store.by_month(int(year), int(month))
    return Response(data)
