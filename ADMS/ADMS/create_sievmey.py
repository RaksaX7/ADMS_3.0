import os
import sys
import django

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ADMS.settings')
django.setup()

from django.contrib.auth.models import User
from accounts.models import Employee

def create_user():
    username = 'Sievmey'
    password = 'mey123'
    
    if User.objects.filter(username=username).exists():
        print(f"User {username} already exists.")
        return
        
    user = User.objects.create_user(
        username=username,
        password=password,
        first_name='Sievmey'
    )
    
    employee_id = f"EMP{user.id:04d}"
    Employee.objects.create(
        user=user,
        employee_id=employee_id,
        department="General",
        role=Employee.ROLE_USER
    )
    
    print(f"Successfully created user {username} with password {password}")

if __name__ == '__main__':
    create_user()
