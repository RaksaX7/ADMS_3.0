"""
User and Company Settings models (mock implementation).
Since we're using in-memory data, these are simple data classes.
"""
from dataclasses import dataclass, field
from typing import Dict


@dataclass
class User:
    """User model with profile and settings."""
    id: int
    username: str
    email: str
    password: str  # In real app, this would be hashed
    full_name: str = ""
    job_title: str = "HR Administrator"
    phone: str = ""
    avatar_initials: str = ""
    notification_prefs: Dict = field(default_factory=dict)
    date_format: str = "YYYY-MM-DD"
    time_format: str = "24h"
    language: str = "en-US"
    compact_mode: bool = False
    two_factor_enabled: bool = False
    login_notifications: bool = True
    session_timeout: bool = True
    audit_trail_enabled: bool = True
    is_staff: bool = True
    is_active: bool = True
    is_superuser: bool = True


@dataclass
class CompanySettings:
    """Company-wide settings."""
    company_name: str = "Acme Corporation"
    work_start_time: str = "09:00"
    work_end_time: str = "17:00"
    late_threshold_minutes: int = 15
