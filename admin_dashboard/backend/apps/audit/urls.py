"""
URL patterns for audit app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path('audit/', views.audit_list, name='audit-list'),
    path('audit/stats/', views.audit_stats, name='audit-stats'),
]
