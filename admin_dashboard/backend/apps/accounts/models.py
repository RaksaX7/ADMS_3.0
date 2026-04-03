"""
User and Company Settings models.
"""
from dataclasses import dataclass, field
from typing import Dict
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Custom User model extending Django's AbstractUser."""
    role = models.CharField(max_length=50, default='USER')
    employee_role = models.CharField(max_length=50, default='USER')
    
    class Meta:
        app_label = 'accounts'


@dataclass
class UserData:
    """User data class for in-memory storage."""
    id: int
    username: str
    email: str
    password: str
    role: str = 'USER'
    employee_role: str = 'USER'
    full_name: str = ""
    job_title: str = "Employee"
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
    is_staff: bool = False
    is_active: bool = True
    is_superuser: bool = False


@dataclass
class CompanySettings:
    """Company-wide settings."""
    company_name: str = "Acme Corporation"
    work_start_time: str = "09:00"
    work_end_time: str = "17:00"
    late_threshold_minutes: int = 15
