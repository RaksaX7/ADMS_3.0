"""
In-memory data store for notifications.
"""
from .models import Notification


class NotificationStore:
    """In-memory notification storage."""
    
    def __init__(self):
        # Initialize with mock data (recipient_id = 1 for admin)
        self.notifications = {
            1: Notification(1, 1, 'Emma Thompson submitted a leave request for Mar 10–14', 'leave', True, '2026-02-28T12:00:00'),
            2: Notification(2, 1, 'Michael Brown was marked absent today', 'attendance', True, '2026-02-28T11:00:00'),
            3: Notification(3, 1, 'Nicole Young submitted a personal leave request', 'leave', True, '2026-02-28T10:00:00'),
            4: Notification(4, 1, 'Monthly report for January 2026 is ready', 'report', False, '2026-02-27T09:00:00'),
            5: Notification(5, 1, 'Rachel Lewis started maternity leave today', 'leave', False, '2026-02-26T08:00:00'),
        }
        self.next_id = 6
    
    def all(self, recipient_id=1):
        """Get all notifications for a recipient."""
        return sorted(
            [n for n in self.notifications.values() if n.recipient_id == recipient_id],
            key=lambda n: n.created_at,
            reverse=True
        )
    
    def get(self, notification_id):
        """Get notification by ID."""
        return self.notifications.get(notification_id)
    
    def filter(self, recipient_id=1, unread_only=False):
        """Filter notifications."""
        results = [n for n in self.notifications.values() if n.recipient_id == recipient_id]
        
        if unread_only:
            results = [n for n in results if n.is_unread]
        
        return sorted(results, key=lambda n: n.created_at, reverse=True)
    
    def create(self, data):
        """Create new notification."""
        notification = Notification(id=self.next_id, **data)
        self.notifications[self.next_id] = notification
        self.next_id += 1
        return notification
    
    def mark_as_read(self, notification_id):
        """Mark notification as read."""
        notification = self.notifications.get(notification_id)
        if notification:
            notification.is_unread = False
        return notification
    
    def mark_all_read(self, recipient_id=1):
        """Mark all notifications as read for a recipient."""
        for notification in self.notifications.values():
            if notification.recipient_id == recipient_id:
                notification.is_unread = False
    
    def unread_count(self, recipient_id=1):
        """Get unread notification count."""
        return len([n for n in self.notifications.values() if n.recipient_id == recipient_id and n.is_unread])


# Global notification store instance
notification_store = NotificationStore()
