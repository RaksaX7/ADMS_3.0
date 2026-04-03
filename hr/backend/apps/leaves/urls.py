"""
URL patterns for leaves app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path('leaves/', views.leave_list_create, name='leave-list-create'),
    path('leaves/<int:pk>/', views.leave_detail, name='leave-detail'),
    path('leaves/<int:pk>/approve/', views.approve_leave, name='approve-leave'),
    path('leaves/<int:pk>/reject/', views.reject_leave, name='reject-leave'),
    path('leaves/stats/', views.leave_stats, name='leave-stats'),
    path('leaves/distribution/', views.leave_distribution, name='leave-distribution'),
]
