"""
URL patterns for QR sessions app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path('qr-sessions/', views.session_list_create, name='qr-session-list-create'),
    path('qr-sessions/<int:pk>/', views.session_detail, name='qr-session-detail'),
    path('qr-sessions/<int:pk>/end/', views.end_session, name='qr-session-end'),
    path('qr-sessions/active/', views.active_session, name='qr-session-active'),
    path('qr-sessions/scan/', views.scan_qr, name='qr-session-scan'),
]
