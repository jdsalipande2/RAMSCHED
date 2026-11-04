from rest_framework.permissions import BasePermission


class IsRegistrar(BasePermission):

    message = "You do not have permission to access this resource."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and hasattr(request.user, 'profile')
            and request.user.profile.role == 'REGISTRAR'
        )


class IsExecutiveDirector(BasePermission):

    message = "You do not have permission to access this resource."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and hasattr(request.user, 'profile')
            and request.user.profile.role == 'EXECUTIVE_DIRECTOR'
        )


class IsSharedFaculty(BasePermission):

    message = "You do not have permission to access this resource."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and hasattr(request.user, 'profile')
            and request.user.profile.role == 'SHARED_FACULTY'
        )