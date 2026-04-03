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
    path('leaves/manager/', views.manager_leaves, name='manager-leaves'),
    path('leaves/<int:pk>/manager-approve/', views.manager_approve_leave, name='manager-approve-leave'),
    path('leaves/<int:pk>/manager-reject/', views.manager_reject_leave, name='manager-reject-leave'),
]
