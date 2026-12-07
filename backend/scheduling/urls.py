from django.urls import path
from . import views
from scheduling.views import (
    academic_year_terms,
    school_list,
    program_list,
    block_list,
    student_list,
    check_existing_student_emails,
)
from .views import (
    student_list,
    bulk_import_students,
    update_student,
)

urlpatterns = [
    path(
        'academic-years-terms/',
        views.academic_year_terms,
        name='academic-year-terms'
    ),

    path(
        'schools/',
        views.school_list,
        name='school-list'
    ),

    path(
        'programs/',
        views.program_list,
        name='program-list'
    ),

    path(
        'blocks/',
        views.block_list,
        name='block-list'
    ),

    path(
        'students/', 
        views.student_list, 
        name='student-list'
    ),

    path(
        'students/<int:student_id>/',
        update_student,
        name='update-student'
    ),

    path(
        'students/bulk-import/',
        bulk_import_students,
        name='bulk-import-students'
    ),

    path(
        'students/check-emails/',
        check_existing_student_emails,
        name='check-existing-student-emails'
    ),
]