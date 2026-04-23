from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_exception_handler


def custom_exception_handler(exc, context):
    response = drf_exception_handler(exc, context)
    if response is None:
        return None

    message = 'Request failed.'
    errors = response.data

    if isinstance(response.data, list):
        if response.data:
            message = str(response.data[0])
            errors = response.data
    elif isinstance(response.data, str):
        message = response.data
        errors = None
    elif isinstance(response.data, dict):
        if 'detail' in response.data and len(response.data) == 1:
            message = str(response.data['detail'])
            errors = None
        elif 'non_field_errors' in response.data:
            non_field_errors = response.data['non_field_errors']
            message = str(non_field_errors[0]) if non_field_errors else message
        elif response.status_code == 400:
            message = 'Validation error.'

    return Response(
        {
            'success': False,
            'message': message,
            'errors': errors,
        },
        status=response.status_code,
    )