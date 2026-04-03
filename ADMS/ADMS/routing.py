from django.urls import path
from manager_api.consumers import AttendanceConsumer

websocket_urlpatterns = [
    path('ws/attendance/', AttendanceConsumer.as_asgi()),
]
