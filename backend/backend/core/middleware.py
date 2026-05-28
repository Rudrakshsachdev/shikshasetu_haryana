import logging
from django.urls import resolve

logger = logging.getLogger('core')

class DebugAuthCSRFMiddleware:
    """
    Diagnostic middleware to debug CSRF/Cookie authentication issues.
    Logs incoming headers, resolved view properties, and response status
    for any requests under the /api/auth/ path.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path.startswith('/api/auth/'):
            try:
                resolver_match = resolve(request.path)
                view_func = resolver_match.func
                view_class = getattr(view_func, 'cls', None)
                csrf_exempt_attr = getattr(view_func, 'csrf_exempt', False)
                
                logger.info(
                    "DEBUG AUTH REQUEST: Path=%s Method=%s ViewClass=%s csrf_exempt=%s",
                    request.path, request.method, view_class, csrf_exempt_attr
                )
                logger.info(
                    "DEBUG AUTH HEADERS: Authorization=%s Cookie=%s X-CSRFToken=%s Origin=%s",
                    request.headers.get('Authorization'),
                    request.headers.get('Cookie'),
                    request.headers.get('X-CSRFToken'),
                    request.headers.get('Origin')
                )
            except Exception as e:
                logger.warning("DEBUG AUTH Middleware resolve error: %s", e)
                
        response = self.get_response(request)
        
        if request.path.startswith('/api/auth/'):
            logger.info("DEBUG AUTH RESPONSE: Path=%s Status=%s", request.path, response.status_code)
            
        return response
