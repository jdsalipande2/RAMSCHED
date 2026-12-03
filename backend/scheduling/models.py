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

class AcademicYear(models.Model):

    year_label = models.CharField(
        max_length=20,
        unique=True
    )

    status = models.CharField(
        max_length=20,
        choices=[
            ('PLANNED', 'Planned'),
            ('ACTIVE', 'Active'),
            ('COMPLETED', 'Completed'),
            ('ARCHIVED', 'Archived'),
        ],
        default='PLANNED'
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )
    
    def __str__(self):
        return f"A.Y. {self.year_label}"


class AcademicTerm(models.Model):

    academic_year = models.ForeignKey(
        AcademicYear,
        on_delete=models.CASCADE,
        related_name='terms'
    )

    term_number = models.PositiveSmallIntegerField(
        choices=[
            (1, 'Term 1'),
            (2, 'Term 2'),
            (3, 'Term 3'),
        ]
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['academic_year', 'term_number'],
                name='unique_term_per_academic_year'
            )
        ]
        ordering = ['academic_year', 'term_number']

    def __str__(self):
        return f"A.Y. {self.academic_year.year_label}, Term {self.term_number}"

class Program(models.Model):

    school = models.ForeignKey(
        School,
        on_delete=models.PROTECT,
        related_name='programs'
    )

    name = models.CharField(
        max_length=150
    )

    is_active = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['school', 'name'],
                name='unique_program_per_school'
            )
        ]
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.school.abbreviation})"

class Block(models.Model):

    program = models.ForeignKey(
        Program,
        on_delete=models.PROTECT,
        related_name='blocks'
    )

    year_level = models.PositiveSmallIntegerField(
        choices=[
            (1, '1st Year'),
            (2, '2nd Year'),
            (3, '3rd Year'),
            (4, '4th Year'),
            (5, '5th Year'),
        ]
    )

    block_name = models.CharField(
        max_length=50
    )

    is_active = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['program', 'year_level', 'block_name'],
                name='unique_block_per_program_year'
            )
        ]
        ordering = ['year_level', 'block_name']

    def __str__(self):
        return f"{self.block_name} ({self.program.name})"

class StudentIDSequence(models.Model):
    admission_year = models.PositiveIntegerField(unique=True)
    last_number = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f"{self.admission_year}: {self.last_number}"

class Student(models.Model):
    block = models.ForeignKey(
        Block,
        on_delete=models.PROTECT,
        related_name='students'
    )
    student_id = models.CharField(max_length=20, unique=True)
    first_name = models.CharField(max_length=100)
    middle_name = models.CharField(max_length=100, blank=True)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    status = models.CharField(
        max_length=10,
        choices=[
            ('ACTIVE', 'Active'),
            ('INACTIVE', 'Inactive'),
        ],
        default='ACTIVE'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['last_name', 'first_name']

    def __str__(self):
        return f"{self.student_id} - {self.first_name} {self.last_name}"