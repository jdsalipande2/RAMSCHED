import re

from django.db import transaction
from django.db.models import Max
from rest_framework import status
from django.http import JsonResponse
from django.db import IntegrityError
from .models import AcademicTerm, School, Program, Block, Student
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.authentication import JWTAuthentication

def academic_year_terms(request):

    if request.method != 'GET':
        return JsonResponse(
            {'message': 'Method not allowed.'},
            status=405
        )

    terms = AcademicTerm.objects.select_related(
        'academic_year'
    ).order_by(
        '-academic_year__year_label',
        '-term_number'
    )

    data = [
        {
            'id': term.id,
            'label': str(term),
        }
        for term in terms
    ]

    return JsonResponse(data, safe=False)

def school_list(request):

    if request.method != 'GET':
        return JsonResponse(
            {'message': 'Method not allowed.'},
            status=405
        )

    schools = School.objects.all().order_by('name')

    data = [
        {
            'id': school.id,
            'name': school.name,
            'abbreviation': school.abbreviation,
        }
        for school in schools
    ]

    return JsonResponse(data, safe=False)

def program_list(request):

    if request.method != 'GET':
        return JsonResponse(
            {'message': 'Method not allowed.'},
            status=405
        )

    school_id = request.GET.get('school_id')

    if not school_id:
        return JsonResponse(
            {'message': 'School ID is required.'},
            status=400
        )

    programs = Program.objects.filter(
        school_id=school_id,
        is_active=True
    ).order_by('name')

    data = [
        {
            'id': program.id,
            'name': program.name,
        }
        for program in programs
    ]

    return JsonResponse(data, safe=False)

def block_list(request):

    if request.method != 'GET':
        return JsonResponse(
            {'message': 'Method not allowed.'},
            status=405
        )

    program_id = request.GET.get('program_id')

    if not program_id:
        return JsonResponse(
            {'message': 'Program ID is required.'},
            status=400
        )

    blocks = Block.objects.filter(
        program_id=program_id,
        is_active=True
    ).order_by('year_level', 'block_name')

    data = [
        {
            'id': block.id,
            'block_name': block.block_name,
            'year_level': block.year_level,
        }
        for block in blocks
    ]

    return JsonResponse(data, safe=False)

def generate_student_id(block):
    """
    Generate a unique student ID based on the block's admission year.
    Example: ARC251 -> 2025-000001
    """

    # Extract the last three digits of the block name.
    match = re.search(r'(\d{2})\d$', block.block_name)

    if not match:
        raise ValueError(
            f"Invalid block name: {block.block_name}"
        )

    admission_year = f"20{match.group(1)}"

    # Find the highest existing student ID for that admission year.
    latest_student = Student.objects.filter(
        student_id__startswith=f"{admission_year}-"
    ).aggregate(
        highest_id=Max('student_id')
    )['highest_id']

    if latest_student:
        latest_number = int(latest_student.split('-')[1])
    else:
        latest_number = 0

    next_number = latest_number + 1

    return f"{admission_year}-{next_number:06d}"

@api_view(['GET', 'POST'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def student_list(request):

    # CREATE STUDENT
    if request.method == 'POST':

        # Only the Registrar can add students.
        if request.user.profile.role != 'REGISTRAR':
            return Response(
                {'message': 'You are not authorized to add students.'},
                status=status.HTTP_403_FORBIDDEN
            )

        required_fields = [
            'first_name',
            'last_name',
            'email',
            'block_id',
        ]

        missing_fields = [
            field for field in required_fields
            if not request.data.get(field)
        ]

        if missing_fields:
            return Response(
                {
                    'message': 'Please provide all required fields.',
                    'missing_fields': missing_fields,
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            with transaction.atomic():

                # Retrieve the selected block.
                block = Block.objects.get(
                    pk=request.data['block_id']
                )

                # Extract the admission year prefix.
                match = re.search(r'(\d{2})\d$', block.block_name)

                if not match:
                    raise ValueError(
                        f"Invalid block name: {block.block_name}"
                    )

                year_prefix = match.group(1)

                # Lock a consistent block record for this admission year.
                Block.objects.select_for_update().filter(
                    block_name__regex=rf'{year_prefix}\d$'
                ).order_by('id').first()

                student_id = generate_student_id(block)

                student = Student.objects.create(
                    block=block,
                    student_id=student_id,
                    first_name=request.data['first_name'].strip(),
                    middle_name=request.data.get('middle_name', '').strip(),
                    last_name=request.data['last_name'].strip(),
                    email=request.data['email'].strip(),
                    status=request.data.get('status', 'ACTIVE'),
                )

            return Response(
                {
                    'message': 'Student successfully added.',
                    'student': {
                        'id': student.id,
                        'student_id': student.student_id,
                        'first_name': student.first_name,
                        'middle_name': student.middle_name,
                        'last_name': student.last_name,
                        'email': student.email,
                        'status': student.status,
                        'block_name': block.block_name,
                    },
                },
                status=status.HTTP_201_CREATED
            )

        except Block.DoesNotExist:
            return Response(
                {'message': 'Selected block does not exist.'},
                status=status.HTTP_404_NOT_FOUND
            )

        except ValueError as error:
            return Response(
                {'message': str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )

        except IntegrityError:
            return Response(
                {'message': 'A student with this email or ID already exists.'},
                status=status.HTTP_400_BAD_REQUEST
            )

    # RETRIEVE STUDENTS
    block_id = request.GET.get('block_id')

    if not block_id:
        return Response(
            {'message': 'Block ID is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    students = Student.objects.filter(
        block_id=block_id
    ).select_related(
        'block'
    ).order_by(
        'last_name',
        'first_name'
    )

    # Restrict Executive Directors to their assigned school.
    if request.user.profile.role == 'EXECUTIVE_DIRECTOR':
        students = students.filter(
            block__program__school=request.user.profile.school
        )

    data = [
        {
            'id': student.id,
            'student_id': student.student_id,
            'first_name': student.first_name,
            'middle_name': student.middle_name,
            'last_name': student.last_name,
            'email': student.email,
            'status': student.status,
            'block_name': student.block.block_name,
        }
        for student in students
    ]

    return Response(data)
