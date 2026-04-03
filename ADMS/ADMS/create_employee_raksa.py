"""
Script to create the employee 'raksa' for testing.
Run from the ADMS/ADMS directory:
    python create_employee_raksa.py
"""
import os
import sys
import django

# Make sure we can import Django settings
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ADMS.settings')
django.setup()

from django.contrib.auth.models import User
from accounts.models import Employee

def create_raksa_user():
    username = 'raksa'
    password = 'raksa123'
    first_name = 'Raksa'
    last_name = 'Employee'
    email = 'raksa@company.com'

    # Create or update the Django User
    user, created = User.objects.get_or_create(username=username)
    user.set_password(password)
    user.first_name = first_name
    user.last_name = last_name
    user.email = email
    user.is_staff = False
    user.save()
    print(f"{'Created' if created else 'Updated'} Django user: {username}")

    # Create or update the Employee profile with USER role
    emp, emp_created = Employee.objects.get_or_create(user=user)
    emp.role = 'USER' # Employee role
    emp.department = 'Engineering'
    emp.is_active = True
    if not emp.employee_id:
        emp.employee_id = 'EMP002'
    emp.save()
    print(f"{'Created' if emp_created else 'Updated'} Employee profile: role=USER, department=Engineering")
    print(f"\n✅ Employee user ready!")
    print(f"   Username : {username}")
    print(f"   Password : {password}")

if __name__ == '__main__':
    create_raksa_user()
