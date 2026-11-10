from django.http import JsonResponse
from .models import AcademicTerm, School, Program, Block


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