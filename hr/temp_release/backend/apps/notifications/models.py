"""
Notification model (mock implementation).
"""
from dataclasses import dataclass
from datetime import datetime


@dataclass
class Notification:
    """Notification model."""
    id: int
    recipient_id: int
    message: str
    notif_type: str
    is_unread: bool = True
    created_at: str = None
    
    def __post_init__(self):
        if not self.created_at:
            self.created_at = datetime.now().isoformat()
