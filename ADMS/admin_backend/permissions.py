"""
admin_backend/permissions.py

Custom DRF permission classes that ensure ONLY admin-role users
can access any endpoint in this app.
"""

from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """
    Allows access only to authenticated users whose role == 'admin'.
    Applies to the standalone AdminUser model in admin_backend.

    Usage:
        permission_classes = [IsAdminRole]
    """

    message = "Access denied. Only users with role='admin' are permitted."

    def has_permission(self, request, view) -> bool:
        if not request.user or not request.user.is_authenticated:
            return False
        # Support both the standalone AdminUser and the main HR User
        # (where role is stored on the Employee profile)
        role = getattr(request.user, 'role', None)
        if role == 'admin':
            return True
        # Fallback: check the HR Employee profile role
        try:
            return request.user.employee.role == 'ADMIN'
        except Exception:
            return False


class IsAdminRoleOrReadOnly(BasePermission):
    """
    Read-only access for any authenticated user.
    Write access only for admin-role users.
    """

    message = "Write access denied. Only admin users can modify this resource."

    def has_permission(self, request, view) -> bool:
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return True
        role = getattr(request.user, 'role', None)
        if role == 'admin':
            return True
        try:
            return request.user.employee.role == 'ADMIN'
        except Exception:
            return False
