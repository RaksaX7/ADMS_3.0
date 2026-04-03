"""
Leave request model (mock implementation).
"""
from dataclasses import dataclass
from datetime import datetime


@dataclass
class LeaveRequest:
    """Leave request model."""
    id: int
    employee_id: int
    employee_name: str
    employee_dept: str
    employee_avatar: str
    leave_type: str
    from_date: str
    to_date: str
    days: int
    reason: str
    status: str
    reviewed_by: str = None
    reviewed_at: str = None
    created_at: str = None
    updated_at: str = None
    
    def __post_init__(self):
        if not self.created_at:
            self.created_at = datetime.now().isoformat()
        if not self.updated_at:
            self.updated_at = datetime.now().isoformat()
