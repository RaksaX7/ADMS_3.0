"""
Audit log model (mock implementation).
"""
from dataclasses import dataclass
from datetime import datetime


@dataclass
class AuditLog:
    """Audit log model."""
    id: int
    user: str
    action: str
    log_type: str
    timestamp: str = None
    ip_address: str = None
    extra_data: dict = None
    
    def __post_init__(self):
        if not self.timestamp:
            self.timestamp = datetime.now().isoformat()
        if self.extra_data is None:
            self.extra_data = {}
