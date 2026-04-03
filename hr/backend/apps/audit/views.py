"""
Audit log views.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .data_store import audit_store
from .serializers import AuditLogSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def audit_list(request):
    """
    List all audit logs (read-only).
    Supports filtering by log_type, search query, and date range.
    """
    # Get query parameters
    log_type = request.query_params.get('log_type', '')
    search = request.query_params.get('search', '')
    date_from = request.query_params.get('date_from', '')
    date_to = request.query_params.get('date_to', '')
    
    # Filter logs
    logs = audit_store.filter(
        log_type=log_type,
        search=search,
        date_from=date_from,
        date_to=date_to
    )
    
    serializer = AuditLogSerializer(
        [l.__dict__ for l in logs],
        many=True
    )
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def audit_stats(request):
    """
    Get audit log statistics.
    """
    stats = audit_store.stats()
    return Response(stats)
