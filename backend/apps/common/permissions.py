"""
Shared DRF permission classes.
"""

from rest_framework import permissions


class IsOwner(permissions.BasePermission):
    """
    Allows access only to the student who owns the record.
    """

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if hasattr(obj, "user"):
            return obj.user_id == request.user.id
        if hasattr(obj, "student"):
            return obj.student.user_id == request.user.id
        return False


class IsAdminUserOnly(permissions.BasePermission):
    """
    Allows access strictly to active staff/administrator users.
    """

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.is_staff
        )
