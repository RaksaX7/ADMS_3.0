"""
URL patterns for reports app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path('reports/dashboard/', views.dashboard_kpis, name='dashboard-kpis'),
    path('reports/monthly-attendance/', views.monthly_attendance, name='reports-monthly-attendance'),
    path('reports/leave-distribution/', views.leave_distribution, name='reports-leave-distribution'),
    path('reports/late-by-dept/', views.late_by_dept, name='reports-late-by-dept'),
    path('reports/dept-performance/', views.dept_performance, name='dept-performance'),
    path('reports/summary-stats/', views.summary_stats, name='summary-stats'),
    path('reports/export/', views.export_report, name='export-report'),
]
