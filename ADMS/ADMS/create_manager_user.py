"""
Script to create a manager user for testing the Manager Dashboard.
Run from the ADMS/ADMS directory:
    python create_manager_user.py
"""
import os
import sys
import django

# Make sure we can import Django settings
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ADMS.settings')
django.setup()

from django.contrib.auth.models import User
from accounts.models import Employee

def create_manager_user():
    username = 'manager'
    password = 'manager123'
    first_name = 'Manager'
    last_name = 'User'
    email = 'manager@company.com'

    # Create or update the Django User
    user, created = User.objects.get_or_create(username=username)
    user.set_password(password)
    user.first_name = first_name
    user.last_name = last_name
    user.email = email
    user.is_staff = False
    user.save()
    print(f"{'Created' if created else 'Updated'} Django user: {username}")

    # Create or update the Employee profile with MANAGER role
    emp, emp_created = Employee.objects.get_or_create(user=user)
    emp.role = 'MANAGER'
    emp.department = 'Management'
    emp.is_active = True
    if not emp.employee_id:
        emp.employee_id = 'MGR001'
    emp.save()
    print(f"{'Created' if emp_created else 'Updated'} Employee profile: role=MANAGER, department=Management")
    print(f"\n✅ Manager user ready!")
    print(f"   Username : {username}")
    print(f"   Password : {password}")
    print(f"   Role     : MANAGER")
    print(f"   Dept     : Management")

if __name__ == '__main__':
    create_manager_user()
