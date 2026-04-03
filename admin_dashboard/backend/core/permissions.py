"""
Custom DRF permissions.
"""
from rest_framework import permissions


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow admins to edit objects.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_staff


class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Custom permission to only allow owners or admins to edit.
    """
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.user == request.user or request.user.is_staff


class IsHR(permissions.BasePermission):
    """
    Permission for HR role - can view all, create manual attendance.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        role = getattr(request.user, 'role', None)
        return role in ['HR', 'ADMIN']


class IsManager(permissions.BasePermission):
    """
    Permission for Manager role - can approve short leaves, manage shifts.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        role = getattr(request.user, 'role', None)
        return role in ['MANAGER', 'ADMIN', 'HR']


class IsEmployee(permissions.BasePermission):
    """
    Permission for Employee role - can view personal data, request OT.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return True


class IsAdminOnly(permissions.BasePermission):
    """
    Permission for Admin only - system overview and reports only.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        role = getattr(request.user, 'role', None)
        return role == 'ADMIN'


def get_user_role(user):
    """Get user role from JWT token payload."""
    return getattr(user, 'role', None)
