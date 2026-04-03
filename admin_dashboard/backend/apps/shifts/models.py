"""
Shift models (mock implementation).
"""
from dataclasses import dataclass, field
from typing import List
from datetime import datetime


@dataclass
class Shift:
    """Shift model."""
    id: int
    name: str
    start_time: str
    end_time: str
    color: str
    days: List[str]
    assigned_count: int = 0
    created_at: str = None
    
    def __post_init__(self):
        if not self.created_at:
            self.created_at = datetime.now().isoformat()


@dataclass
class ShiftAssignment:
    """Shift assignment model."""
    id: int
    shift_id: int
    employee_id: int
    is_active: bool = True
    assigned_at: str = None
    assigned_by: str = "Admin"
    
    def __post_init__(self):
        if not self.assigned_at:
            self.assigned_at = datetime.now().isoformat()
