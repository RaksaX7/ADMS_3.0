"""
admin_backend/models.py

Standalone Admin User model and System Settings model.
This app is completely isolated from the HR employee models.
Only users with role='admin' can access any endpoint in this app.
"""

from django.contrib.auth.models import AbstractUser
from django.db import models


class AdminUser(AbstractUser):
    """
    Standalone admin user model.
    Completely separate from the main HR User / Employee model.
    Only 'admin' role is accepted — non-admin logins are rejected at the API level.
    """

    ROLE_CHOICES = [
        ('admin', 'Administrator'),
    ]

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='admin',
        help_text="Must always be 'admin'. Non-admin users are blocked at login.",
    )

    # Rename collision fields so AbstractUser doesn't clash with auth.User
    groups = models.ManyToManyField(
        'auth.Group',
        related_name='admin_backend_users',
        blank=True,
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='admin_backend_users',
        blank=True,
    )

    class Meta:
        db_table = 'admin_backend_adminuser'
        verbose_name = 'Admin User'
        verbose_name_plural = 'Admin Users'

    def __str__(self):
        return f'{self.username} ({self.role})'

    def is_admin_role(self) -> bool:
        return self.role == 'admin'


class SystemSetting(models.Model):
    """Key-value store for system-wide settings, editable only by admins."""

    key = models.CharField(max_length=100, unique=True)
    value = models.TextField()
    category = models.CharField(max_length=50, default='general')
    description = models.CharField(max_length=255, blank=True)
    updated_at = models.DateTimeField(auto_now=True)
    updated_by = models.ForeignKey(
        AdminUser,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='settings_updated',
    )

    class Meta:
        db_table = 'admin_backend_systemsetting'
        ordering = ['key']

    def __str__(self):
        return f'[{self.category}] {self.key} = {self.value}'

    @classmethod
    def get(cls, key: str, default: str = '') -> str:
        try:
            return cls.objects.get(key=key).value
        except cls.DoesNotExist:
            return default

    @classmethod
    def set(cls, key: str, value: str, user=None, category='general'):
        obj, _ = cls.objects.get_or_create(key=key)
        obj.value = value
        obj.category = category
        obj.updated_by = user
        obj.save()
        return obj


class AuditLog(models.Model):
    """Logs high-priority administrative actions for compliance and tracking."""
    
    ACTION_LOGIN = "LOGIN"
    ACTION_LOGOUT = "LOGOUT"
    ACTION_QR_START = "QR_START"
    ACTION_LEAVE_APPROVE = "LEAVE_APPROVE"
    ACTION_LEAVE_REJECT = "LEAVE_REJECT"
    ACTION_EMPLOYEE_CREATE = "EMPLOYEE_CREATE"
    ACTION_EMPLOYEE_UPDATE = "EMPLOYEE_UPDATE"
    ACTION_EMPLOYEE_DELETE = "EMPLOYEE_DELETE"

    user = models.ForeignKey(AdminUser, on_delete=models.CASCADE, related_name='audit_logs')
    action = models.CharField(max_length=50)
    target = models.CharField(max_length=255, blank=True, help_text="ID or name of the affected entity")
    details = models.TextField(blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'admin_backend_auditlog'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.created_at} - {self.user.username} - {self.action}"
