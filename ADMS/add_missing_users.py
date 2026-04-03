#!/usr/bin/env python
"""
Script to add missing users for ADMS application
"""
import os
import sys
import django

# Setup Django
sys.path.insert(0, os.path.dirname(__file__))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ADMS.settings')
django.setup()

from django.contrib.auth.models import User
from accounts.models import Employee

def add_missing_users():
    # Create employee user
    emp_username = 'shan'
    emp_password = 'shan123'
    
    if not User.objects.filter(username=emp_username).exists():
        emp_user = User.objects.create_user(
            username=emp_username,
            email='shan@example.com',
            password=emp_password
        )
        # Create Employee record
        Employee.objects.get_or_create(
            user=emp_user,
            defaults={
                'role': Employee.ROLE_USER,
                'is_active': True
            }
        )
        print(f"✓ Created employee user: {emp_username} with password: {emp_password}")
    else:
        print(f"✓ Employee user '{emp_username}' already exists")

if __name__ == '__main__':
    add_missing_users()
    print("\n✓ User creation complete!")