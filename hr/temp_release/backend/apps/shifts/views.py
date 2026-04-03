"""
Shift views.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .data_store import shift_store
from .serializers import ShiftSerializer, ShiftCreateUpdateSerializer, ShiftAssignSerializer
from apps.audit.data_store import audit_store


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def shift_list_create(request):
    """
    List all shifts or create new shift.
    """
    if request.method == 'GET':
        shifts = shift_store.all()
        serializer = ShiftSerializer(
            [s.__dict__ for s in shifts],
            many=True
        )
        return Response(serializer.data)
    
    elif request.method == 'POST':
        serializer = ShiftCreateUpdateSerializer(data=request.data)
        if serializer.is_valid():
            shift = shift_store.create({
                **serializer.validated_data,
                'assigned_count': 0
            })
            
            # Log audit
            audit_store.create({
                'user': 'Admin',
                'action': f'Created shift: {shift.name} ({shift.start_time}–{shift.end_time})',
                'log_type': 'Shift',
            })
            
            return Response(
                ShiftSerializer(shift.__dict__).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def shift_detail(request, pk):
    """
    Retrieve, update, or delete a shift.
    """
    shift = shift_store.get(pk)
    
    if not shift:
        return Response(
            {"detail": "Shift not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        serializer = ShiftSerializer(shift.__dict__)
        return Response(serializer.data)
    
    elif request.method in ['PUT', 'PATCH']:
        partial = request.method == 'PATCH'
        serializer = ShiftCreateUpdateSerializer(
            data=request.data,
            partial=partial
        )
        
        if serializer.is_valid():
            shift_store.update(pk, serializer.validated_data)
            updated_shift = shift_store.get(pk)
            
            # Log audit
            audit_store.create({
                'user': 'Admin',
                'action': f'Updated shift: {updated_shift.name}',
                'log_type': 'Shift',
            })
            
            return Response(ShiftSerializer(updated_shift.__dict__).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        shift_store.delete(pk)
        
        audit_store.create({
            'user': 'Admin',
            'action': f'Deleted shift: {shift.name}',
            'log_type': 'Shift',
        })
        
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def shift_employees(request, pk):
    """
    Get employees assigned to a shift.
    """
    shift = shift_store.get(pk)
    
    if not shift:
        return Response(
            {"detail": "Shift not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    assignments = shift_store.get_employees(pk)
    
    return Response({
        'shift_id': pk,
        'employees': [{'id': a.employee_id} for a in assignments]
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def assign_employees(request, pk):
    """
    Assign employees to a shift.
    """
    shift = shift_store.get(pk)
    
    if not shift:
        return Response(
            {"detail": "Shift not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    serializer = ShiftAssignSerializer(data=request.data)
    if serializer.is_valid():
        employee_ids = serializer.validated_data['employee_ids']
        shift_store.assign_employees(pk, employee_ids)
        
        audit_store.create({
            'user': 'Admin',
            'action': f'Assigned {len(employee_ids)} employees to {shift.name}',
            'log_type': 'Shift',
        })
        
        return Response({"detail": "Employees assigned successfully"})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def unassign_employees(request, pk):
    """
    Remove employees from a shift.
    """
    shift = shift_store.get(pk)
    
    if not shift:
        return Response(
            {"detail": "Shift not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    serializer = ShiftAssignSerializer(data=request.data)
    if serializer.is_valid():
        employee_ids = serializer.validated_data['employee_ids']
        shift_store.unassign_employees(pk, employee_ids)
        
        return Response({"detail": "Employees unassigned successfully"})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def weekly_schedule(request):
    """
    Get weekly shift schedule.
    """
    schedule = shift_store.weekly_schedule()
    return Response(schedule)
