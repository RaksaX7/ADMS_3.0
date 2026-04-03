"""
Employee model (mock implementation).
"""
from dataclasses import dataclass
from datetime import datetime


@dataclass
class Employee:
    """Employee model."""
    id: int
    name: str
    email: str
    dept: str
    position: str
    status: str
    leave_balance: int
    join_date: str
    avatar: str
    created_at: str = None
    updated_at: str = None
    
    def __post_init__(self):
        if not self.created_at:
            self.created_at = datetime.now().isoformat()
        if not self.updated_at:
            self.updated_at = datetime.now().isoformat()
