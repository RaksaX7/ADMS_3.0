"""
Overtime views.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from datetime import datetime

from .data_store import overtime_store
from apps.audit.data_store import audit_store


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def overtime_list_create(request):
    """
    List overtime records or create new request.
    """
    if request.method == 'GET':
        employee_id = request.query_params.get('employee_id', '')
        status_filter = request.query_params.get('status', '')
        
        records = overtime_store.filter(employee_id=employee_id, status=status_filter)
        
        result = []
        for r in records:
            result.append({
                'id': r.id,
                'employee_id': r.employee_id,
                'employee_name': r.employee_name,
                'date': r.date,
                'hours': r.hours,
                'reason': r.reason,
                'status': r.status,
                'approved_by': r.approved_by,
                'approved_at': r.approved_at,
                'created_at': r.created_at,
            })
        
        return Response(result)
    
    elif request.method == 'POST':
        employee_id = request.data.get('employee_id')
        employee_name = request.data.get('employee_name', 'Employee')
        date = request.data.get('date')
        hours = request.data.get('hours')
        reason = request.data.get('reason', '')
        
        if not employee_id or not date or not hours:
            return Response(
                {"detail": "employee_id, date, and hours are required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        record = overtime_store.create({
            'employee_id': int(employee_id),
            'employee_name': employee_name,
            'date': date,
            'hours': float(hours),
            'reason': reason,
            'status': 'Pending',
        })
        
        audit_store.create({
            'user': employee_name,
            'action': f'Created overtime request: {hours}h on {date}',
            'log_type': 'Overtime',
        })
        
        return Response({
            'id': record.id,
            'employee_id': record.employee_id,
            'employee_name': record.employee_name,
            'date': record.date,
            'hours': record.hours,
            'reason': record.reason,
            'status': record.status,
            'created_at': record.created_at,
        }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def overtime_summary(request):
    """
    Get overtime summary for an employee.
    """
    employee_id = request.query_params.get('employee_id')
    
    if not employee_id:
        return Response(
            {"detail": "employee_id is required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    total_hours = overtime_store.total_hours(int(employee_id))
    records = overtime_store.filter(employee_id=employee_id)
    
    pending = len([r for r in records if r.status == 'Pending'])
    approved = len([r for r in records if r.status == 'Approved'])
    rejected = len([r for r in records if r.status == 'Rejected'])
    
    return Response({
        'employee_id': int(employee_id),
        'total_hours': total_hours,
        'pending_count': pending,
        'approved_count': approved,
        'rejected_count': rejected,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def approve_overtime(request, pk):
    """
    Manager approves overtime request.
    """
    record = overtime_store.get(pk)
    
    if not record:
        return Response(
            {"detail": "Overtime record not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if record.status != 'Pending':
        return Response(
            {"detail": "Only pending requests can be approved"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    approved_by = request.data.get('approved_by', 'Manager')
    record = overtime_store.approve(pk, approved_by)
    
    audit_store.create({
        'user': approved_by,
        'action': f'Approved overtime: {record.employee_name} - {record.hours}h',
        'log_type': 'Overtime',
    })
    
    return Response({
        'id': record.id,
        'status': record.status,
        'approved_by': record.approved_by,
        'approved_at': record.approved_at,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def reject_overtime(request, pk):
    """
    Manager rejects overtime request.
    """
    record = overtime_store.get(pk)
    
    if not record:
        return Response(
            {"detail": "Overtime record not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if record.status != 'Pending':
        return Response(
            {"detail": "Only pending requests can be rejected"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    record = overtime_store.reject(pk)
    
    audit_store.create({
        'user': 'Manager',
        'action': f'Rejected overtime: {record.employee_name}',
        'log_type': 'Overtime',
    })
    
    return Response({
        'id': record.id,
        'status': record.status,
    })
