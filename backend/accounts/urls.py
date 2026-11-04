from django.urls import path
from .views import LoginView, ProtectedTestView, RegistrarTestView, ExecutiveDirectorTestView, SharedFacultyTestView
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('protected/', ProtectedTestView.as_view(), name='protected'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('registrar-test/', RegistrarTestView.as_view(), name='registrar_test'),
    path('executive-director-test/', ExecutiveDirectorTestView.as_view(), name='executive_director_test'),
    path('shared-faculty-test/', SharedFacultyTestView.as_view(), name='shared_faculty_test'),
]