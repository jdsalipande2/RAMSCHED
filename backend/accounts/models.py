from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):

    class Role(models.TextChoices):
        REGISTRAR = 'REGISTRAR', 'Registrar'
        EXECUTIVE_DIRECTOR = 'EXECUTIVE_DIRECTOR', 'Executive Director'
        SHARED_FACULTY = 'SHARED_FACULTY', 'Shared Faculty'

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    school = models.ForeignKey(
        'scheduling.School',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='user_profiles'
    )

    role = models.CharField(
        max_length=50,
        choices=Role.choices
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.email} - {self.get_role_display()}"