"""
Notification views.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .data_store import notification_store
from .serializers import NotificationSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def notification_list(request):
    """
    List notifications for current user.
    Supports filtering by unread_only.
    """
    unread_only = request.query_params.get('unread_only', '').lower() == 'true'
    
    # In this mock, we always use recipient_id = 1 (admin)
    notifications = notification_store.filter(recipient_id=1, unread_only=unread_only)
    
    serializer = NotificationSerializer(
        [n.__dict__ for n in notifications],
        many=True
    )
    return Response(serializer.data)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def mark_notification_read(request, pk):
    """
    Mark a notification as read.
    """
    notification = notification_store.get(pk)
    
    if not notification:
        return Response(
            {"detail": "Notification not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    notification_store.mark_as_read(pk)
    
    return Response({"detail": "Notification marked as read"})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_all_read(request):
    """
    Mark all notifications as read for current user.
    """
    notification_store.mark_all_read(recipient_id=1)
    
    return Response({"detail": "All notifications marked as read"})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def unread_count(request):
    """
    Get unread notification count.
    """
    count = notification_store.unread_count(recipient_id=1)
    
    return Response({"count": count})
