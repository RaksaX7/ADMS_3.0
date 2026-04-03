"""
In-memory data store for leave requests.
"""
from .models import LeaveRequest
from datetime import datetime


class LeaveStore:
    """In-memory leave request storage."""
    
    def __init__(self):
        # Initialize with mock data
        self.requests = {
            1: LeaveRequest(1, 1, 'Emma Thompson', 'Engineering', 'ET', 'Annual Leave', '2026-03-10', '2026-03-14', 5, 'Family vacation trip overseas', 'Pending'),
            2: LeaveRequest(2, 2, 'James Wilson', 'Marketing', 'JW', 'Sick Leave', '2026-03-02', '2026-03-03', 2, 'Medical appointment and recovery', 'Approved'),
            3: LeaveRequest(3, 3, 'Sarah Chen', 'HR', 'SC', 'Personal Leave', '2026-03-15', '2026-03-15', 1, 'Personal emergency', 'Pending'),
            4: LeaveRequest(4, 4, 'Michael Brown', 'Finance', 'MB', 'Annual Leave', '2026-04-01', '2026-04-10', 10, 'Planned family holiday', 'Pending'),
            5: LeaveRequest(5, 14, 'Daniel Clark', 'Engineering', 'DC', 'Sick Leave', '2026-03-05', '2026-03-05', 1, 'Doctor visit for routine check-up', 'Approved'),
            6: LeaveRequest(6, 15, 'Rachel Lewis', 'Marketing', 'RL', 'Maternity Leave', '2026-04-15', '2026-07-15', 91, 'Maternity leave', 'Approved'),
            7: LeaveRequest(7, 12, 'Kevin Garcia', 'Sales', 'KG', 'Annual Leave', '2026-03-20', '2026-03-25', 6, "Attending cousin's wedding out of town", 'Rejected'),
            8: LeaveRequest(8, 19, 'Nicole Young', 'HR', 'NY', 'Personal Leave', '2026-03-08', '2026-03-08', 1, 'Family event', 'Pending'),
        }
        self.next_id = 9
    
    def all(self):
        """Get all leave requests."""
        return list(self.requests.values())
    
    def get(self, request_id):
        """Get leave request by ID."""
        return self.requests.get(request_id)
    
    def filter(self, **kwargs):
        """Filter leave requests."""
        results = self.requests.values()
        
        if 'status' in kwargs and kwargs['status']:
            results = [r for r in results if r.status == kwargs['status']]
        
        if 'leave_type' in kwargs and kwargs['leave_type']:
            results = [r for r in results if r.leave_type == kwargs['leave_type']]
        
        if 'employee_id' in kwargs and kwargs['employee_id']:
            results = [r for r in results if r.employee_id == int(kwargs['employee_id'])]
        
        if 'search' in kwargs and kwargs['search']:
            search = kwargs['search'].lower()
            results = [r for r in results if search in r.employee_name.lower()]
        
        return list(results)
    
    def create(self, data):
        """Create new leave request."""
        request = LeaveRequest(id=self.next_id, **data)
        self.requests[self.next_id] = request
        self.next_id += 1
        return request
    
    def update(self, request_id, data):
        """Update leave request."""
        request = self.requests.get(request_id)
        if request:
            for key, value in data.items():
                if hasattr(request, key):
                    setattr(request, key, value)
            request.updated_at = datetime.now().isoformat()
        return request
    
    def delete(self, request_id):
        """Delete leave request."""
        if request_id in self.requests:
            del self.requests[request_id]
            return True
        return False
    
    def approve(self, request_id, reviewed_by):
        """Approve leave request."""
        request = self.requests.get(request_id)
        if request and request.status == 'Pending':
            request.status = 'Approved'
            request.reviewed_by = reviewed_by
            request.reviewed_at = datetime.now().isoformat()
            return request
        return None
    
    def reject(self, request_id, reviewed_by):
        """Reject leave request."""
        request = self.requests.get(request_id)
        if request and request.status == 'Pending':
            request.status = 'Rejected'
            request.reviewed_by = reviewed_by
            request.reviewed_at = datetime.now().isoformat()
            return request
        return None
    
    def stats(self):
        """Get leave request statistics."""
        requests = list(self.requests.values())
        return {
            'total': len(requests),
            'pending': len([r for r in requests if r.status == 'Pending']),
            'approved': len([r for r in requests if r.status == 'Approved']),
            'rejected': len([r for r in requests if r.status == 'Rejected']),
        }
    
    def distribution(self):
        """Get leave type distribution."""
        return [
            {'name': 'Annual Leave', 'value': 45, 'color': '#22d3ee'},
            {'name': 'Sick Leave', 'value': 28, 'color': '#10b981'},
            {'name': 'Personal', 'value': 15, 'color': '#f59e0b'},
            {'name': 'Maternity', 'value': 8, 'color': '#8b5cf6'},
            {'name': 'Unpaid', 'value': 4, 'color': '#ef4444'},
        ]


# Global leave store instance
leave_store = LeaveStore()
