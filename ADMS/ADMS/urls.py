"""
URL configuration for ADMS project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.shortcuts import redirect
import sys
import os

# Dynamically import the root admin_api views to bypass module shadowing.
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)
from admin_api.views import create_qr_session, end_qr_session

urlpatterns = [
    path('', lambda request: redirect('login'), name='home'),
    path('admin/', admin.site.urls),
    # path('login/', login_view, name='login'),
    # path('logout/', logout_view, name='logout'),
    # path('dashboard/', dashboard_view, name='dashboard'),
    # # Remove old employees_view direct mapping
    # # path('employees/', employees_view, name='employees'),
    # path('attendance/', attendance_view, name='attendance'),
    # path('reports/', reports_view, name='reports'),
    # path('admin-panel/', admin_view, name='admin'),
    # # QR Attendance System URLs
    # path('user-dashboard/', user_dashboard_view, name='user_dashboard'),

    # Main app URLs (login, dashboards, HR pages like /hr/departments/)
    path('', include('accounts.urls')),

    # Settings URLs
    path('settings/', include('settings_app.urls')),
    
    # API
    path('api/', include('api.urls')),

    # Admin Dashboard API (Old Standalone)
    path('admin_api/v1/qr-session/create/', create_qr_session, name='admin_root_create_qr_session'),
    path('admin_api/v1/qr-session/<int:pk>/end/', end_qr_session, name='admin_root_end_qr_session'),
    path('admin_api/', include('admin_api.urls')),

    # System Admin API (New Integrated Dashboard)
    path('api/admin/', include('admin_backend.urls')),

    # Analytics URLs
    path('analytics/', include('analytics.urls')),

    # Manager Dashboard API
    path('api/manager/', include('manager_api.urls')),

    # Redirect /admin-portal/ to the new separate React Admin app
    path('admin-portal/', lambda request: redirect('http://localhost:5328/login')),
]