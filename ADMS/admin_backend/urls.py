"""
admin_backend/urls.py

URL routing for the standalone Admin Backend API.
Base path: /api/admin/
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AdminLoginView,
    AdminUserViewSet,
    SystemSettingListView,
    SystemSettingDetailView,
    AdminDashboardAnalyticsView,
    AdminMonthlyAttendanceTrendView,
    AdminLeaveDistributionView,
    AdminLiveAttendanceView,
    AdminQRDashboardView,
    ResetSettingsView,
    admin_reports_view,
    assign_role_view,
    AdminAuditLogView,
    AdminAuditLogStatsView,
    AdminAuditLogExportView,
    AdminGlobalSearchView,
)

router = DefaultRouter()
# /api/admin/users/ -> AdminUserViewSet
router.register(r'users', AdminUserViewSet, basename='admin-users')

urlpatterns = [
    # 1. Auth Endpoint
    path('login/', AdminLoginView.as_view(), name='admin-login'),

    # 2. Analytics Dashboard
    path('dashboard/', AdminDashboardAnalyticsView.as_view(), name='admin-dashboard'),
    path('monthly-attendance/', AdminMonthlyAttendanceTrendView.as_view(), name='admin-monthly-attendance'),
    path('leave-distribution/', AdminLeaveDistributionView.as_view(), name='admin-leave-distribution'),
    path('live-attendance/', AdminLiveAttendanceView.as_view(), name='admin-live-attendance'),
    path('qr-dashboard/', AdminQRDashboardView.as_view(), name='qr-dashboard'),

    # 3. Users CRUD (handled by router)
    path('', include(router.urls)),

    # 3. Role Assignment
    path('users/assign-role/', assign_role_view, name='assign-role'),

    # 4. Settings CRUD
    path('settings/', SystemSettingListView.as_view(), name='settings-list'),
    path('settings/reset/', ResetSettingsView.as_view(), name='settings-reset'),
    path('settings/<str:key>/', SystemSettingDetailView.as_view(), name='settings-detail'),

    # 5. Reports Overview
    path('reports/', admin_reports_view, name='admin-reports'),

    # 6. Audit Logs
    path('audit-logs/export/', AdminAuditLogExportView.as_view(), name='admin-audit-logs-export'),
    path('audit-logs/stats/', AdminAuditLogStatsView.as_view(), name='admin-audit-logs-stats'),
    path('audit-logs/', AdminAuditLogView.as_view(), name='admin-audit-logs'),

    # 7. Global Search
    path('search/', AdminGlobalSearchView.as_view(), name='admin-search'),
]
