"""
URL patterns for overtime app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path('overtime/', views.overtime_list_create, name='overtime-list-create'),
    path('overtime/summary/', views.overtime_summary, name='overtime-summary'),
    path('overtime/<int:pk>/approve/', views.approve_overtime, name='approve-overtime'),
    path('overtime/<int:pk>/reject/', views.reject_overtime, name='reject-overtime'),
]
