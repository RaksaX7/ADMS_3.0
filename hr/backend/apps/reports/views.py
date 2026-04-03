"""
Reports and analytics views.
"""
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.employees.data_store import employee_store
from apps.attendance.data_store import attendance_store
from apps.leaves.data_store import leave_store


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_kpis(request):
    """
    Get dashboard KPI summary.
    """
    # Get employee stats
    employee_stats = employee_store.stats()
    total_employees = employee_stats['active']
    
    # Get today's attendance summary
    attendance_summary = attendance_store.summary('2026-02-28')
    present_today = attendance_summary['present'] + attendance_summary['late']
    on_leave_today = attendance_summary['leave']
    late_today = attendance_summary['late']
    
    # Get pending leave requests
    leave_stats = leave_store.stats()
    pending_requests = leave_stats['pending']
    
    # Calculate attendance rate
    attendance_rate = attendance_summary['attendance_rate']
    
    return Response({
        'total_employees': total_employees,
        'present_today': present_today,
        'on_leave_today': on_leave_today,
        'late_today': late_today,
        'pending_requests': pending_requests,
        'attendance_rate': attendance_rate,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def monthly_attendance(request):
    """
    Get 12-month attendance trend.
    """
    trend = attendance_store.monthly_trend()
    return Response(trend)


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
def late_by_dept(request):
    """
    Get late incidents by department.
    """
    data = attendance_store.late_by_dept()
    return Response(data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dept_performance(request):
    """
    Get department performance metrics.
    """
    # Mock data for department performance
    performance = [
        {
            'dept': 'Engineering',
            'attendance': 94.2,
            'on_time': 91.5,
            'avg_hours': 8.9,
            'rating': 'Excellent'
        },
        {
            'dept': 'Marketing',
            'attendance': 88.7,
            'on_time': 84.3,
            'avg_hours': 8.5,
            'rating': 'Good'
        },
        {
            'dept': 'HR',
            'attendance': 96.1,
            'on_time': 94.8,
            'avg_hours': 8.7,
            'rating': 'Excellent'
        },
        {
            'dept': 'Finance',
            'attendance': 92.5,
            'on_time': 89.2,
            'avg_hours': 9.1,
            'rating': 'Excellent'
        },
        {
            'dept': 'Operations',
            'attendance': 87.3,
            'on_time': 82.1,
            'avg_hours': 8.4,
            'rating': 'Good'
        },
        {
            'dept': 'Sales',
            'attendance': 84.9,
            'on_time': 78.6,
            'avg_hours': 8.2,
            'rating': 'Average'
        },
    ]
    
    return Response(performance)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def summary_stats(request):
    """
    Get YTD summary statistics.
    """
    stats = {
        'working_days': 45,
        'avg_attendance_rate': 89.3,
        'avg_leave_days': 2.8,
        'total_late_incidents': 67,
    }
    
    return Response(stats)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def export_report(request):
    """
    Export report (mock implementation).
    """
    report_type = request.data.get('report_type', 'attendance')
    format_type = request.data.get('format', 'pdf')
    period = request.data.get('period', {})
    
    # In a real implementation, this would generate and return a file
    return Response({
        'message': f'{report_type.capitalize()} report in {format_type} format would be generated here',
        'report_type': report_type,
        'format': format_type,
        'period': period
    })
