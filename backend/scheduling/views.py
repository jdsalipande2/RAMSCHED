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
from scheduling.models import Student
from scheduling.models import StudentIDSequence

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

    # Extract the admission year from the block name.
    match = re.search(r'(\d{2})\d$', block.block_name)

    if not match:
        raise ValueError(
            f"Invalid block name: {block.block_name}"
        )

    admission_year = int(f"20{match.group(1)}")

    # Retrieve or create the sequence for this admission year.
    latest_student = Student.objects.filter(
        student_id__startswith=f"{admission_year}-"
    ).aggregate(
        highest_id=Max('student_id')
    )['highest_id']

    initial_number = (
        int(latest_student.split('-')[1])
        if latest_student
        else 0
    )

    try:
        sequence, created = StudentIDSequence.objects.get_or_create(
            admission_year=admission_year,
            defaults={'last_number': initial_number}
        )
    except IntegrityError:
        sequence = StudentIDSequence.objects.get(
            admission_year=admission_year
        )

    # Lock the sequence record before incrementing it.
    sequence = StudentIDSequence.objects.select_for_update().get(
        pk=sequence.pk
    )

    sequence.last_number += 1
    sequence.save(update_fields=['last_number'])

    return f"{admission_year}-{sequence.last_number:06d}"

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


@api_view(['PUT'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def update_student(request, student_id):

    # Only the Registrar can update student records.
    if request.user.profile.role != 'REGISTRAR':
        return Response(
            {'message': 'You are not authorized to update student records.'},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        student = Student.objects.select_related('block').get(
            pk=student_id
        )

        required_fields = [
            'first_name',
            'last_name',
            'email',
            'status',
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

        first_name = request.data['first_name'].strip()
        middle_name = request.data.get('middle_name', '').strip()
        last_name = request.data['last_name'].strip()
        email = request.data['email'].strip()
        student_status = request.data['status'].upper()

        if not first_name or not last_name:
            return Response(
                {'message': 'First name and last name cannot be blank.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', email):
            return Response(
                {'message': 'Please provide a valid email address.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if student_status not in ['ACTIVE', 'INACTIVE']:
            return Response(
                {'message': 'Invalid student status.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check whether another student already uses this email.
        email_exists = Student.objects.filter(
            email__iexact=email
        ).exclude(
            pk=student.pk
        ).exists()

        if email_exists:
            return Response(
                {'message': 'A student with this email already exists.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        student.first_name = first_name
        student.middle_name = middle_name
        student.last_name = last_name
        student.email = email
        student.status = student_status

        student.save()

        return Response(
            {
                'message': 'Student record successfully updated.',
                'student': {
                    'id': student.id,
                    'student_id': student.student_id,
                    'first_name': student.first_name,
                    'middle_name': student.middle_name,
                    'last_name': student.last_name,
                    'email': student.email,
                    'status': student.status,
                    'block_name': student.block.block_name,
                },
            },
            status=status.HTTP_200_OK
        )

    except Student.DoesNotExist:
        return Response(
            {'message': 'Student record not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

@api_view(['POST'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def bulk_import_students(request):

    # Only the Registrar can import students.
    if request.user.profile.role != 'REGISTRAR':
        return Response(
            {'message': 'You are not authorized to import students.'},
            status=status.HTTP_403_FORBIDDEN
        )

    block_id = request.data.get('block_id')
    students_data = request.data.get('students')

    # Check required request data.
    if not block_id or not students_data:
        return Response(
            {'message': 'Block ID and student records are required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Make sure students is a list.
    if not isinstance(students_data, list):
        return Response(
            {'message': 'Student records must be provided as a list.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    MAX_IMPORT_RECORDS = 500

    if len(students_data) > MAX_IMPORT_RECORDS:
        return Response(
            {
                'message': (
                    f'You can only import up to '
                    f'{MAX_IMPORT_RECORDS} students per import.'
                )
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # Retrieve the selected block.
    try:
        block = Block.objects.select_related(
            'program__school'
        ).get(pk=block_id)

    except Block.DoesNotExist:
        return Response(
            {'message': 'Selected block does not exist.'},
            status=status.HTTP_404_NOT_FOUND
        )

    # Make sure the uploaded file contains student records.
    if not students_data:
        return Response(
            {'message': 'The uploaded file contains no student records.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Validate all student records before saving.
    errors = []

    required_fields = [
        'first_name',
        'last_name',
        'email',
        'status',
    ]

    for index, student in enumerate(students_data, start=2):

        if not isinstance(student, dict):
            errors.append({
                'row': index,
                'message': 'Invalid student record format.'
            })
            continue

        for field in required_fields:
            if not isinstance(student.get(field), str) or not student[field].strip():
                errors.append({
                    'row': index,
                    'field': field,
                    'message': f'{field.replace("_", " ").title()} is required.'
                })

        email = student.get('email', '')

        if isinstance(email, str) and email.strip():
            if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', email.strip()):
                errors.append({
                    'row': index,
                    'field': 'email',
                    'message': 'Invalid email address.'
                })

        student_status = student.get('status')

        if isinstance(student_status, str):
            if student_status.strip().upper() not in ['ACTIVE', 'INACTIVE']:
                errors.append({
                    'row': index,
                    'field': 'status',
                    'message': 'Status must be ACTIVE or INACTIVE.'
                })

    # Normalize email addresses from the uploaded records.
    email_rows = []

    for index, student in enumerate(students_data, start=2):
        if (
            isinstance(student, dict)
            and isinstance(student.get('email'), str)
            and student.get('email').strip()
        ):
            email_rows.append((
                index,
                student['email'].strip().lower()
            ))

    emails = [email for _, email in email_rows]

    # Check for duplicate emails within the uploaded file.
    if len(emails) != len(set(emails)):
        seen_emails = set()

        for row_number, email in email_rows:
            if email in seen_emails:
                errors.append({
                    'row': row_number,
                    'field': 'email',
                    'message': 'Duplicate email in uploaded file.'
                })

            seen_emails.add(email)

    # Check for email addresses already registered in the database.
    existing_emails = set()

    for email in emails:
        if Student.objects.filter(email__iexact=email).exists():
            existing_emails.add(email)

    existing_emails = {
        email.lower() for email in existing_emails
    }

    for row_number, email in email_rows:
        if email in existing_emails:
            errors.append({
                'row': row_number,
                'field': 'email',
                'message': 'Email already exists in the database.'
            })

    if errors:
        return Response(
            {
                'message': 'Some student records failed validation.',
                'errors': errors,
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        with transaction.atomic():

            imported_students = []

            for student_data in students_data:

                student_id = generate_student_id(block)

                student = Student.objects.create(
                    block=block,
                    student_id=student_id,
                    first_name=student_data['first_name'].strip(),
                    middle_name=student_data.get('middle_name', '').strip(),
                    last_name=student_data['last_name'].strip(),
                    email=student_data['email'].strip(),
                    status=student_data['status'].strip().upper(),
                )

                imported_students.append({
                    'student_id': student.student_id,
                    'first_name': student.first_name,
                    'last_name': student.last_name,
                    'email': student.email,
                })

        return Response(
            {
                'message': 'Students successfully imported.',
                'imported_count': len(imported_students),
                'students': imported_students,
            },
            status=status.HTTP_201_CREATED
        )

    except IntegrityError:
        return Response(
            {
                'message': 'Import failed. One or more student records already exist.'
            },
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def check_existing_student_emails(request):
    emails = request.data.get('emails', [])

    if not isinstance(emails, list):
        return Response(
            {'error': 'Emails must be provided as a list.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    normalized_emails = [
        email.strip().lower()
        for email in emails
        if isinstance(email, str) and email.strip()
    ]

    existing_emails = Student.objects.filter(
        email__in=normalized_emails
    ).values_list('email', flat=True)

    return Response({
        'existing_emails': list(existing_emails)
    })
