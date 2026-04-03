"""
Employee views.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .data_store import employee_store
from .serializers import EmployeeSerializer, EmployeeCreateUpdateSerializer
from apps.audit.data_store import audit_store


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def employee_list_create(request):
    """
    List all employees or create new employee.
    Supports filtering by dept, status, and search query.
    """
    if request.method == 'GET':
        # Get query parameters
        dept = request.query_params.get('dept', '')
        status_filter = request.query_params.get('status', '')
        search = request.query_params.get('search', '')
        
        # Filter employees
        employees = employee_store.filter(
            dept=dept,
            status=status_filter,
            search=search
        )
        
        # Serialize and return
        serializer = EmployeeSerializer(
            [e.__dict__ for e in employees],
            many=True
        )
        return Response(serializer.data)
    
    elif request.method == 'POST':
        serializer = EmployeeCreateUpdateSerializer(data=request.data)
        if serializer.is_valid():
            employee = employee_store.create(serializer.validated_data)
            
            # Log audit
            audit_store.create({
                'user': 'Admin',
                'action': f'Added new employee: {employee.name} ({employee.dept} Dept.)',
                'log_type': 'Employee',
            })
            
            return Response(
                EmployeeSerializer(employee.__dict__).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def employee_detail(request, pk):
    """
    Retrieve, update, or delete an employee.
    """
    employee = employee_store.get(pk)
    
    if not employee:
        return Response(
            {"detail": "Employee not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        serializer = EmployeeSerializer(employee.__dict__)
        return Response(serializer.data)
    
    elif request.method in ['PUT', 'PATCH']:
        partial = request.method == 'PATCH'
        serializer = EmployeeCreateUpdateSerializer(
            data=request.data,
            partial=partial
        )
        
        if serializer.is_valid():
            employee_store.update(pk, serializer.validated_data)
            updated_employee = employee_store.get(pk)
            
            # Log audit
            audit_store.create({
                'user': 'Admin',
                'action': f'Updated employee profile for {updated_employee.name}',
                'log_type': 'Employee',
            })
            
            return Response(EmployeeSerializer(updated_employee.__dict__).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        employee_store.delete(pk)
        
        # Log audit
        audit_store.create({
            'user': 'Admin',
            'action': f'Deleted employee: {employee.name}',
            'log_type': 'Employee',
        })
        
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def employee_stats(request):
    """
    Get employee statistics.
    """
    stats = employee_store.stats()
    return Response(stats)
