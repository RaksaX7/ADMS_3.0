"""
URL patterns for notifications app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path('notifications/', views.notification_list, name='notification-list'),
    path('notifications/<int:pk>/read/', views.mark_notification_read, name='mark-notification-read'),
    path('notifications/mark-all-read/', views.mark_all_read, name='mark-all-read'),
    path('notifications/unread-count/', views.unread_count, name='unread-count'),
]
