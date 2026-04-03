"""
Leave request views.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .data_store import leave_store
from .serializers import LeaveRequestSerializer, LeaveRequestCreateSerializer
from apps.audit.data_store import audit_store
from apps.employees.data_store import employee_store


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def leave_list_create(request):
    """
    List all leave requests or create new request.
    """
    if request.method == 'GET':
        # Get query parameters
        status_filter = request.query_params.get('status', '')
        leave_type = request.query_params.get('leave_type', '')
        employee_id = request.query_params.get('employee_id', '')
        search = request.query_params.get('search', '')
        
        # Filter requests
        requests = leave_store.filter(
            status=status_filter,
            leave_type=leave_type,
            employee_id=employee_id,
            search=search
        )
        
        serializer = LeaveRequestSerializer(
            [r.__dict__ for r in requests],
            many=True
        )
        return Response(serializer.data)
    
    elif request.method == 'POST':
        serializer = LeaveRequestCreateSerializer(data=request.data)
        if serializer.is_valid():
            leave_request = leave_store.create(serializer.validated_data)
            
            # Log audit
            audit_store.create({
                'user': 'Admin',
                'action': f'Created leave request for {leave_request.employee_name} ({leave_request.leave_type}, {leave_request.from_date}–{leave_request.to_date})',
                'log_type': 'Leave',
            })
            
            return Response(
                LeaveRequestSerializer(leave_request.__dict__).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def leave_detail(request, pk):
    """
    Retrieve, update, or delete a leave request.
    """
    leave_request = leave_store.get(pk)
    
    if not leave_request:
        return Response(
            {"detail": "Leave request not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        serializer = LeaveRequestSerializer(leave_request.__dict__)
        return Response(serializer.data)
    
    elif request.method in ['PUT', 'PATCH']:
        if leave_request.status != 'Pending':
            return Response(
                {"detail": "Only pending requests can be updated"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        partial = request.method == 'PATCH'
        serializer = LeaveRequestCreateSerializer(
            data=request.data,
            partial=partial
        )
        
        if serializer.is_valid():
            leave_store.update(pk, serializer.validated_data)
            updated_request = leave_store.get(pk)
            
            return Response(LeaveRequestSerializer(updated_request.__dict__).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        if leave_request.status != 'Pending':
            return Response(
                {"detail": "Only pending requests can be deleted"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        leave_store.delete(pk)
        
        audit_store.create({
            'user': 'Admin',
            'action': f'Deleted leave request for {leave_request.employee_name}',
            'log_type': 'Leave',
        })
        
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def approve_leave(request, pk):
    """
    Approve a leave request.
    """
    leave_request = leave_store.get(pk)
    
    if not leave_request:
        return Response(
            {"detail": "Leave request not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if leave_request.status != 'Pending':
        return Response(
            {"detail": "Only pending requests can be approved"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    leave_request = leave_store.approve(pk, 'Admin')
    
    # Deduct leave balance
    employee = employee_store.get(leave_request.employee_id)
    if employee:
        employee.leave_balance = max(0, employee.leave_balance - leave_request.days)
    
    # Log audit
    audit_store.create({
        'user': 'Admin',
        'action': f'Approved leave request for {leave_request.employee_name} ({leave_request.leave_type}, {leave_request.from_date}–{leave_request.to_date})',
        'log_type': 'Leave',
    })
    
    return Response(LeaveRequestSerializer(leave_request.__dict__).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def reject_leave(request, pk):
    """
    Reject a leave request.
    """
    leave_request = leave_store.get(pk)
    
    if not leave_request:
        return Response(
            {"detail": "Leave request not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if leave_request.status != 'Pending':
        return Response(
            {"detail": "Only pending requests can be rejected"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    leave_request = leave_store.reject(pk, 'Admin')
    
    # Log audit
    audit_store.create({
        'user': 'Admin',
        'action': f'Rejected leave request for {leave_request.employee_name} ({leave_request.leave_type}, {leave_request.from_date}–{leave_request.to_date})',
        'log_type': 'Leave',
    })
    
    return Response(LeaveRequestSerializer(leave_request.__dict__).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def leave_stats(request):
    """
    Get leave request statistics.
    """
    stats = leave_store.stats()
    return Response(stats)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def leave_distribution(request):
    """
    Get leave type distribution.
    """
    distribution = leave_store.distribution()
    return Response(distribution)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def manager_leaves(request):
    """
    Get leaves that manager can approve (≤3 days or sick leave).
    """
    status_filter = request.query_params.get('status', '')
    leave_type = request.query_params.get('leave_type', '')
    search = request.query_params.get('search', '')
    
    all_leaves = leave_store.all()
    
    manager_approvable = [
        leave for leave in all_leaves
        if leave.days <= 3 or leave.leave_type == 'Sick Leave'
    ]
    
    if status_filter:
        manager_approvable = [l for l in manager_approvable if l.status == status_filter]
    
    if leave_type:
        manager_approvable = [l for l in manager_approvable if l.leave_type == leave_type]
    
    if search:
        search = search.lower()
        manager_approvable = [l for l in manager_approvable if search in l.employee_name.lower()]
    
    serializer = LeaveRequestSerializer(
        [r.__dict__ for r in manager_approvable],
        many=True
    )
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def manager_approve_leave(request, pk):
    """
    Manager approves a leave request (≤3 days or sick leave).
    """
    leave_request = leave_store.get(pk)
    
    if not leave_request:
        return Response(
            {"detail": "Leave request not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if leave_request.status != 'Pending':
        return Response(
            {"detail": "Only pending requests can be approved"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if leave_request.days > 3 and leave_request.leave_type != 'Sick Leave':
        return Response(
            {"detail": "Managers can only approve leaves ≤3 days or sick leave"},
            status=status.HTTP_403_FORBIDDEN
        )
    
    reviewer = request.data.get('reviewer_name', 'Manager')
    leave_request = leave_store.approve(pk, reviewer)
    
    employee = employee_store.get(leave_request.employee_id)
    if employee:
        employee.leave_balance = max(0, employee.leave_balance - leave_request.days)
    
    audit_store.create({
        'user': reviewer,
        'action': f'Manager approved leave for {leave_request.employee_name} ({leave_request.days} days)',
        'log_type': 'Leave',
    })
    
    return Response(LeaveRequestSerializer(leave_request.__dict__).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def manager_reject_leave(request, pk):
    """
    Manager rejects a leave request.
    """
    leave_request = leave_store.get(pk)
    
    if not leave_request:
        return Response(
            {"detail": "Leave request not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if leave_request.status != 'Pending':
        return Response(
            {"detail": "Only pending requests can be rejected"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    reviewer = request.data.get('reviewer_name', 'Manager')
    leave_request = leave_store.reject(pk, reviewer)
    
    audit_store.create({
        'user': reviewer,
        'action': f'Manager rejected leave for {leave_request.employee_name}',
        'log_type': 'Leave',
    })
    
    return Response(LeaveRequestSerializer(leave_request.__dict__).data)
