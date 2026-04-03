"""
In-memory data store for audit logs.
"""
from .models import AuditLog
from datetime import datetime


class AuditStore:
    """In-memory audit log storage."""
    
    def __init__(self):
        # Initialize with mock data
        self.logs = {
            1: AuditLog(1, 'Admin', 'Approved leave request for Emma Thompson (Annual Leave, Mar 10–14)', 'Leave', '2026-02-28T14:30:00'),
            2: AuditLog(2, 'Admin', 'Updated attendance record for James Wilson — Feb 27', 'Attendance', '2026-02-28T13:45:00'),
            3: AuditLog(3, 'Michelle Johnson', 'Added new employee: Steven King (Engineering Dept.)', 'Employee', '2026-02-28T11:20:00'),
            4: AuditLog(4, 'Admin', 'Rejected leave request for Kevin Garcia (Annual Leave, Mar 20–25)', 'Leave', '2026-02-28T10:55:00'),
            5: AuditLog(5, 'Michelle Johnson', 'Modified shift assignment for Daniel Clark to Day Shift', 'Shift', '2026-02-28T10:15:00'),
            6: AuditLog(6, 'Admin', 'Exported Monthly Attendance Report — February 2026', 'Report', '2026-02-28T09:30:00'),
            7: AuditLog(7, 'Admin', 'Added holiday: Company Anniversary (Mar 15, 2026)', 'Holiday', '2026-02-27T16:00:00'),
            8: AuditLog(8, 'Nicole Young', 'Updated employee profile for Rachel Lewis', 'Employee', '2026-02-27T15:30:00'),
            9: AuditLog(9, 'Admin', 'Approved leave request for Daniel Clark (Sick Leave, Mar 5)', 'Leave', '2026-02-27T14:00:00'),
            10: AuditLog(10, 'System', 'Automated system backup completed successfully', 'System', '2026-02-27T12:00:00'),
            11: AuditLog(11, 'Admin', 'Created Night Shift schedule for weekend rotation', 'Shift', '2026-02-26T17:20:00'),
            12: AuditLog(12, 'Michelle Johnson', 'Updated leave balance for 5 employees (annual reset)', 'Employee', '2026-02-26T09:00:00'),
        }
        self.next_id = 13
    
    def all(self):
        """Get all audit logs."""
        return sorted(list(self.logs.values()), key=lambda l: l.timestamp, reverse=True)
    
    def get(self, log_id):
        """Get audit log by ID."""
        return self.logs.get(log_id)
    
    def filter(self, **kwargs):
        """Filter audit logs."""
        results = self.logs.values()
        
        if 'log_type' in kwargs and kwargs['log_type']:
            results = [l for l in results if l.log_type == kwargs['log_type']]
        
        if 'search' in kwargs and kwargs['search']:
            search = kwargs['search'].lower()
            results = [
                l for l in results
                if search in l.action.lower() or search in l.user.lower()
            ]
        
        if 'date_from' in kwargs and kwargs['date_from']:
            results = [l for l in results if l.timestamp >= kwargs['date_from']]
        
        if 'date_to' in kwargs and kwargs['date_to']:
            results = [l for l in results if l.timestamp <= kwargs['date_to']]
        
        return sorted(list(results), key=lambda l: l.timestamp, reverse=True)
    
    def create(self, data):
        """Create new audit log."""
        log = AuditLog(id=self.next_id, **data)
        self.logs[self.next_id] = log
        self.next_id += 1
        return log
    
    def stats(self):
        """Get audit log statistics."""
        logs = list(self.logs.values())
        by_type = {}
        for log in logs:
            by_type[log.log_type] = by_type.get(log.log_type, 0) + 1
        
        return {
            'total': len(logs),
            'by_type': by_type
        }


# Global audit store instance
audit_store = AuditStore()
