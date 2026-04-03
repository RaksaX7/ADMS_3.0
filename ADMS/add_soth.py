import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ADMS.settings')
django.setup()

from django.contrib.auth import get_user_model
from accounts.models import Employee

User = get_user_model()

username = "Soth"
password = "soth123"

# Create or get user
user, created = User.objects.get_or_create(username=username)
user.set_password(password)
user.save()

# Create or get employee profile
employee, emp_created = Employee.objects.get_or_create(user=user)
if emp_created or not employee.employee_id:
    employee.employee_id = f"EMP-{user.id:04d}"
    employee.role = Employee.ROLE_USER
    employee.save()

msg = "Created" if created else "Updated"
print(f"Successfully {msg.lower()} employee '{username}' with password '{password}'. Employee ID: {employee.employee_id}")
