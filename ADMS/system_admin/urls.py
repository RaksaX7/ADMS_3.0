from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import UserAdminViewSet, admin_dashboard_stats, recent_activities

router = DefaultRouter()
router.register(r'users', UserAdminViewSet, basename='admin-users')

urlpatterns = [
    # GET /api/admin/stats/
    path('stats/', admin_dashboard_stats, name='system_admin_stats'),
    
    # GET /api/admin/activities/
    path('activities/', recent_activities, name='system_admin_activities'),
    
    # User endpoints (GET list, PUT/PATCH update, DELETE soft delete) handled by the router
    # GET /api/admin/users/
    # PUT/PATCH /api/admin/users/<id>/
    # DELETE /api/admin/users/<id>/
    path('', include(router.urls)),
]
