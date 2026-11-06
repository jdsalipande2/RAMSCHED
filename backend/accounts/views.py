from django.contrib.auth import authenticate
from django.contrib.auth.models import User

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated

from .permissions import IsRegistrar, IsExecutiveDirector, IsSharedFaculty
from .serializers import LoginSerializer


class LoginView(APIView):

    def post(self, request):
        serializer = LoginSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {
                    "message": "Invalid request.",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        email = serializer.validated_data['email']
        password = serializer.validated_data['password']

        try:
            user = User.objects.get(email__iexact=email)
        except User.DoesNotExist:
            return Response(
                {"message": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        authenticated_user = authenticate(
            request,
            username=user.username,
            password=password
        )

        if authenticated_user is None:
            return Response(
                {"message": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not authenticated_user.is_active:
            return Response(
                {"message": "Your account is inactive."},
                status=status.HTTP_403_FORBIDDEN
            )

        refresh = RefreshToken.for_user(authenticated_user)

        return Response(
            {
                "message": "Login successful.",
                "data": {
                    "user": {
                        "id": authenticated_user.id,
                        "username": authenticated_user.username,
                        "email": authenticated_user.email,
                        "role": authenticated_user.profile.role,
                        "school": {
                            "name": authenticated_user.profile.school.name,
                            "abbreviation": authenticated_user.profile.school.abbreviation,
                        } if authenticated_user.profile.school else None,
                    },
                    "tokens": {
                        "refresh": str(refresh),
                        "access": str(refresh.access_token),
                    }
                }
            },
            status=status.HTTP_200_OK
        )

class ProtectedTestView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(
            {
                "message": "You have successfully accessed a protected endpoint.",
                "user": {
                    "id": request.user.id,
                    "username": request.user.username,
                    "email": request.user.email,
                    "role": request.user.profile.role,
                }
            },
            status=status.HTTP_200_OK
        )

class RegistrarTestView(APIView):

    permission_classes = [IsAuthenticated, IsRegistrar]

    def get(self, request):
        return Response(
            {
                "message": "Welcome, Registrar! You have access to this resource.",
                "role": request.user.profile.role,
            },
            status=status.HTTP_200_OK
        )

class ExecutiveDirectorTestView(APIView):

    permission_classes = [IsAuthenticated, IsExecutiveDirector]

    def get(self, request):
        return Response(
            {
                "message": "Welcome, Executive Director! You have access to this resource.",
                "role": request.user.profile.role,
            },
            status=status.HTTP_200_OK
        )


class SharedFacultyTestView(APIView):

    permission_classes = [IsAuthenticated, IsSharedFaculty]

    def get(self, request):
        return Response(
            {
                "message": "Welcome, Shared Faculty! You have access to this resource.",
                "role": request.user.profile.role,
            },
            status=status.HTTP_200_OK
        )