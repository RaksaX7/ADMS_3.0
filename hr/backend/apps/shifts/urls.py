"""
URL patterns for shifts app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path('shifts/', views.shift_list_create, name='shift-list-create'),
    path('shifts/<int:pk>/', views.shift_detail, name='shift-detail'),
    path('shifts/<int:pk>/employees/', views.shift_employees, name='shift-employees'),
    path('shifts/<int:pk>/assign/', views.assign_employees, name='assign-employees'),
    path('shifts/<int:pk>/unassign/', views.unassign_employees, name='unassign-employees'),
    path('shifts/weekly-schedule/', views.weekly_schedule, name='weekly-schedule'),
]
