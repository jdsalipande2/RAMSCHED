from django.db import models


class School(models.Model):

    name = models.CharField(
        max_length=150,
        unique=True
    )

    abbreviation = models.CharField(
        max_length=20,
        unique=True
    )

    def __str__(self):
        return f"{self.name} ({self.abbreviation})"
