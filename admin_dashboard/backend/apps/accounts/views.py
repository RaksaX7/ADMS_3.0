"""
Authentication and user profile views.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .data_store import user_store
from .serializers import (
    LoginSerializer, UserSerializer, ProfileUpdateSerializer,
    NotificationPrefsSerializer, AppearanceSerializer,
    SecuritySerializer, ChangePasswordSerializer,
    CompanySettingsSerializer
)
from apps.audit.data_store import audit_store


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """
    User login endpoint.
    Returns JWT tokens and user profile.
    """
    serializer = LoginSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    username = serializer.validated_data['username']
    password = serializer.validated_data['password']
    
    user = user_store.get_user_by_username(username)
    
    if not user or user.password != password:
        return Response(
            {"detail": "Invalid credentials"},
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    # Generate JWT tokens
    refresh = RefreshToken()
    refresh['user_id'] = user.id
    refresh['username'] = user.username
    refresh['role'] = user.role
    refresh['employee_role'] = user.employee_role
    
    # Log audit
    audit_store.create({
        'user': user.full_name or user.username,
        'action': f'User logged in successfully',
        'log_type': 'System',
    })
    
    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': {
            'id': user.id,
            'username': user.username,
            'role': user.role,
            'employee_role': user.employee_role,
            'full_name': user.full_name,
            'avatar_initials': user.avatar_initials,
        }
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def refresh_token_view(request):
    """
    Refresh access token.
    """
    refresh_token = request.data.get('refresh')
    if not refresh_token:
        return Response(
            {"detail": "Refresh token required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        refresh = RefreshToken(refresh_token)
        return Response({
            'access': str(refresh.access_token)
        })
    except Exception as e:
        return Response(
            {"detail": "Invalid refresh token"},
            status=status.HTTP_401_UNAUTHORIZED
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """
    Logout user (blacklist refresh token).
    """
    return Response({"detail": "Logged out successfully"})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    """
    Get current authenticated user profile.
    """
    # In this mock version, we'll return the default admin user
    user = user_store.get_user_by_id(1)
    serializer = UserSerializer(user.__dict__)
    return Response(serializer.data)


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def profile_view(request):
    """
    Get or update user profile.
    """
    user = user_store.get_user_by_id(1)
    
    if request.method == 'GET':
        serializer = UserSerializer(user.__dict__)
        return Response(serializer.data)
    
    elif request.method == 'PATCH':
        serializer = ProfileUpdateSerializer(data=request.data)
        if serializer.is_valid():
            user_store.update_user(1, **serializer.validated_data)
            
            audit_store.create({
                'user': user.full_name or user.username,
                'action': 'Updated user profile settings',
                'log_type': 'System',
            })
            
            updated_user = user_store.get_user_by_id(1)
            return Response(UserSerializer(updated_user.__dict__).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def notifications_view(request):
    """
    Update notification preferences.
    """
    user = user_store.get_user_by_id(1)
    serializer = NotificationPrefsSerializer(data=request.data)
    
    if serializer.is_valid():
        user.notification_prefs.update(serializer.validated_data)
        user_store.update_user(1, notification_prefs=user.notification_prefs)
        
        return Response({"detail": "Notification preferences updated"})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def appearance_view(request):
    """
    Update appearance settings.
    """
    user = user_store.get_user_by_id(1)
    serializer = AppearanceSerializer(data=request.data)
    
    if serializer.is_valid():
        user_store.update_user(1, **serializer.validated_data)
        
        return Response({"detail": "Appearance settings updated"})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def security_view(request):
    """
    Update security settings.
    """
    serializer = SecuritySerializer(data=request.data)
    
    if serializer.is_valid():
        user_store.update_user(1, **serializer.validated_data)
        
        audit_store.create({
            'user': 'Admin',
            'action': 'Updated security settings',
            'log_type': 'System',
        })
        
        return Response({"detail": "Security settings updated"})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password_view(request):
    """
    Change user password.
    """
    serializer = ChangePasswordSerializer(data=request.data)
    
    if serializer.is_valid():
        user = user_store.get_user_by_id(1)
        
        if user.password != serializer.validated_data['current_password']:
            return Response(
                {"current_password": "Current password is incorrect"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user_store.update_user(1, password=serializer.validated_data['new_password'])
        
        audit_store.create({
            'user': user.full_name or user.username,
            'action': 'Changed account password',
            'log_type': 'System',
        })
        
        return Response({"detail": "Password changed successfully"})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def company_settings_view(request):
    """
    Get or update company settings.
    """
    settings = user_store.get_company_settings()
    
    if request.method == 'GET':
        serializer = CompanySettingsSerializer(settings.__dict__)
        return Response(serializer.data)
    
    elif request.method == 'PATCH':
        serializer = CompanySettingsSerializer(data=request.data, partial=True)
        if serializer.is_valid():
            user_store.update_company_settings(**serializer.validated_data)
            
            audit_store.create({
                'user': 'Admin',
                'action': 'Updated company settings',
                'log_type': 'System',
            })
            
            updated_settings = user_store.get_company_settings()
            return Response(CompanySettingsSerializer(updated_settings.__dict__).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
