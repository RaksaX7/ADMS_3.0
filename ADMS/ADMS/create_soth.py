import os
import sys
import django

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ADMS.settings')
django.setup()

from django.contrib.auth.models import User
from accounts.models import Employee

def create_soth_user():
    username = 'Soth'
    password = 'soth123'
    first_name = 'Soth'

    user, created = User.objects.get_or_create(username=username)
    user.set_password(password)
    user.first_name = first_name
    user.is_staff = False
    user.save()
    print(f"{'Created' if created else 'Updated'} Django user: {username}")

    emp, emp_created = Employee.objects.get_or_create(user=user)
    emp.role = 'USER'
    emp.is_active = True
    if not emp.employee_id:
        emp.employee_id = f'EMP00{user.id}'
    emp.save()
    print(f"{'Created' if emp_created else 'Updated'} Employee profile")
    print(f"\n✅ Employee user ready!")
    print(f"   Username : {username}")
    print(f"   Password : {password}")

if __name__ == '__main__':
    create_soth_user()
