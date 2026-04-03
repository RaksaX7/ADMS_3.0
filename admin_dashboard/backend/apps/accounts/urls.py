"""
URL patterns for accounts app.
"""
from django.urls import path
from . import views

urlpatterns = [
    # Authentication
    path('auth/login/', views.login_view, name='login'),
    path('auth/refresh/', views.refresh_token_view, name='refresh'),
    path('auth/logout/', views.logout_view, name='logout'),
    path('auth/me/', views.me_view, name='me'),
    
    # Settings
    path('settings/profile/', views.profile_view, name='profile'),
    path('settings/notifications/', views.notifications_view, name='notifications'),
    path('settings/appearance/', views.appearance_view, name='appearance'),
    path('settings/security/', views.security_view, name='security'),
    path('settings/change-password/', views.change_password_view, name='change-password'),
    path('settings/company/', views.company_settings_view, name='company-settings'),
]
