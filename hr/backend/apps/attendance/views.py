"""
Attendance views.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .data_store import attendance_store
from .serializers import AttendanceRecordSerializer, AttendanceCreateUpdateSerializer
from apps.audit.data_store import audit_store


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def attendance_list_create(request):
    """
    List all attendance records or create new record.
    Supports filtering by date, dept, status, employee_id, and search query.
    """
    if request.method == 'GET':
        # Get query parameters
        date = request.query_params.get('date', '')
        dept = request.query_params.get('dept', '')
        status_filter = request.query_params.get('status', '')
        employee_id = request.query_params.get('employee_id', '')
        search = request.query_params.get('search', '')
        
        # Filter records
        records = attendance_store.filter(
            date=date,
            dept=dept,
            status=status_filter,
            employee_id=employee_id,
            search=search
        )
        
        serializer = AttendanceRecordSerializer(
            [r.__dict__ for r in records],
            many=True
        )
        return Response(serializer.data)
    
    elif request.method == 'POST':
        serializer = AttendanceCreateUpdateSerializer(data=request.data)
        if serializer.is_valid():
            record = attendance_store.create(serializer.validated_data)
            
            # Log audit
            audit_store.create({
                'user': 'Admin',
                'action': f'Created attendance record for {record.employee_name} — {record.date}',
                'log_type': 'Attendance',
            })
            
            return Response(
                AttendanceRecordSerializer(record.__dict__).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def attendance_detail(request, pk):
    """
    Retrieve or update an attendance record.
    """
    record = attendance_store.get(pk)
    
    if not record:
        return Response(
            {"detail": "Attendance record not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        serializer = AttendanceRecordSerializer(record.__dict__)
        return Response(serializer.data)
    
    elif request.method in ['PUT', 'PATCH']:
        partial = request.method == 'PATCH'
        serializer = AttendanceCreateUpdateSerializer(
            data=request.data,
            partial=partial
        )
        
        if serializer.is_valid():
            attendance_store.update(pk, serializer.validated_data)
            updated_record = attendance_store.get(pk)
            
            # Log audit
            audit_store.create({
                'user': 'Admin',
                'action': f'Updated attendance record for {updated_record.employee_name} — {updated_record.date}',
                'log_type': 'Attendance',
            })
            
            return Response(AttendanceRecordSerializer(updated_record.__dict__).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def attendance_summary(request):
    """
    Get daily attendance summary.
    """
    date = request.query_params.get('date', '2026-02-28')
    summary = attendance_store.summary(date)
    return Response(summary)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def monthly_trend(request):
    """
    Get 12-month attendance trend.
    """
    trend = attendance_store.monthly_trend()
    return Response(trend)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def late_by_dept(request):
    """
    Get late incidents by department.
    """
    data = attendance_store.late_by_dept()
    return Response(data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def export_attendance(request):
    """
    Export attendance data (mock implementation).
    """
    format_type = request.data.get('format', 'csv')
    
    # In a real implementation, this would generate and return a file
    return Response({
        'message': f'Attendance export in {format_type} format would be generated here',
        'format': format_type
    })
