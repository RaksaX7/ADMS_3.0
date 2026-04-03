import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ADMS.settings')
django.setup()

from admin_backend.models import AdminUser

username = 'admin'
email = 'admin@hradms.com'
password = 'admin123'

if not AdminUser.objects.filter(username=username).exists():
    user = AdminUser(username=username, email=email, role='admin', is_staff=True, is_superuser=True)
    user.set_password(password)
    user.save()
    print("Admin user created successfully.")
else:
    print("Admin user already exists.")
