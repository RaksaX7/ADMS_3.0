"""
Custom middleware for audit logging and request tracking.
"""
from apps.audit.data_store import audit_store


class AuditMiddleware:
    """
    Middleware to automatically log certain actions.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        
        # Log write operations (POST, PUT, PATCH, DELETE)
        if request.method in ['POST', 'PUT', 'PATCH', 'DELETE']:
            user = getattr(request, 'user', None)
            if user and user.is_authenticated:
                # Get IP address
                x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
                if x_forwarded_for:
                    ip_address = x_forwarded_for.split(',')[0]
                else:
                    ip_address = request.META.get('REMOTE_ADDR')
                
                # Log the action (specific logging is done in views)
                # This is just a placeholder for general tracking
        
        return response
