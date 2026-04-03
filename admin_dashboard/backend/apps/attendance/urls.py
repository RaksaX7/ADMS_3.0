"""
URL patterns for attendance app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path('attendance/', views.attendance_list_create, name='attendance-list-create'),
    path('attendance/<int:pk>/', views.attendance_detail, name='attendance-detail'),
    path('attendance/summary/', views.attendance_summary, name='attendance-summary'),
    path('attendance/monthly-trend/', views.monthly_trend, name='monthly-trend'),
    path('attendance/late-by-dept/', views.late_by_dept, name='late-by-dept'),
    path('attendance/export/', views.export_attendance, name='export-attendance'),
    path('attendance/manual/', views.manual_attendance, name='manual-attendance'),
]
