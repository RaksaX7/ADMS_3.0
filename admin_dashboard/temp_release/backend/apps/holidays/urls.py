"""
URL patterns for holidays app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path('holidays/', views.holiday_list_create, name='holiday-list-create'),
    path('holidays/<int:pk>/', views.holiday_detail, name='holiday-detail'),
    path('holidays/by-month/', views.holidays_by_month, name='holidays-by-month'),
]
