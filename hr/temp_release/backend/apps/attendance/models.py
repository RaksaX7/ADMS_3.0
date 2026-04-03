"""
Attendance model (mock implementation).
"""
from dataclasses import dataclass
from datetime import datetime


@dataclass
class AttendanceRecord:
    """Attendance record model."""
    id: int
    employee_id: int
    employee_name: str
    employee_dept: str
    date: str
    check_in: str
    check_out: str
    work_hours: str
    status: str
    note: str = ""
    created_at: str = None
    updated_at: str = None
    
    def __post_init__(self):
        if not self.created_at:
            self.created_at = datetime.now().isoformat()
        if not self.updated_at:
            self.updated_at = datetime.now().isoformat()
