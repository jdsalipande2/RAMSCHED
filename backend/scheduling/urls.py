from django.urls import path
from . import views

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
]