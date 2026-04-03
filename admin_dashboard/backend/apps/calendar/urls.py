"""
URL patterns for calendar app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path('calendar/team/', views.team_calendar, name='team-calendar'),
    path('calendar/personal/', views.personal_calendar, name='personal-calendar'),
]
