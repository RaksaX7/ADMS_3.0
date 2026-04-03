import os
from django.apps import AppConfig

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ADMS.settings')

class AdminBackendConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'admin_backend'
    verbose_name = 'Admin Backend'
