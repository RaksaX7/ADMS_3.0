"""
URL configuration for hr_backend project.
"""
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/', include('apps.accounts.urls')),
    path('api/v1/', include('apps.employees.urls')),
    path('api/v1/', include('apps.attendance.urls')),
    path('api/v1/', include('apps.leaves.urls')),
    path('api/v1/', include('apps.shifts.urls')),
    path('api/v1/', include('apps.holidays.urls')),
    path('api/v1/', include('apps.reports.urls')),
    path('api/v1/', include('apps.audit.urls')),
    path('api/v1/', include('apps.notifications.urls')),
    path('api/v1/', include('apps.calendar.urls')),
    path('api/v1/', include('apps.overtime.urls')),
    path('api/v1/', include('apps.qr_sessions.urls')),
]
