from django.urls import path
from api.serializers_jwt import CustomTokenObtainPairView

urlpatterns = [
    path('login/', CustomTokenObtainPairView.as_view(), name='admin_api_login'),
]
