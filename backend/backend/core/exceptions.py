"""
This file defines a custom exception handler for a Django REST Framework application. The `custom_exception_handler` function processes exceptions raised during API requests and formats the response in a consistent structure. It checks the type of the response data to determine the appropriate message and error details to include in the response. The final response includes a success flag, a message describing the error, and any relevant error details, all while maintaining the original HTTP status code of the exception.
"""


from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_exception_handler


def custom_exception_handler(exc, context):

    """
    This function serves as a custom exception handler for a Django REST Framework application. It takes an exception and the context in which it occurred, processes the exception using DRF's default exception handler, and then formats the response to include a success flag, a message, and any relevant error details. The function checks the type of the response data to determine how to extract the message and errors, ensuring that the response is consistent regardless of the structure of the original exception data.

    args:
        exc: The exception that was raised during the API request.
        context: The context in which the exception occurred, typically including information about the request and view.
    returns:
        A Response object containing a structured error message, a success flag set to False, and any relevant error details, along with the appropriate HTTP status code.
    """
    import traceback
    print("=== EXCEPTION DEBUG ===")
    traceback.print_exception(type(exc), exc, exc.__traceback__)
    print("=======================")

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