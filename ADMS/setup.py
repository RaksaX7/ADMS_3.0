#!/usr/bin/env python
"""
Setup script for Django Attendance Management System
This script helps with initial configuration and creates sample data.
"""

import os
import sys
import django

# Add the project directory to the path
project_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.append(project_dir)

# Set up Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ADMS.settings')
django.setup()

from django.contrib.auth.models import User
from accounts.models import Employee, QRSession, Attendance
from django.utils import timezone
from datetime import timedelta

def create_sample_users():
    """Create sample users for testing"""
    print("Creating sample users...")
    
    # Create admin user
    admin_user, created = User.objects.get_or_create(
        username='admin',
        defaults={
            'first_name': 'System',
            'last_name': 'Administrator',
            'email': 'admin@company.com',
            'is_staff': True,
            'is_superuser': True
        }
    )
    if created:
        admin_user.set_password('admin123')
        admin_user.save()
        print(f"✓ Created admin user: admin/admin123")
    
    # Create regular users
    users_data = [
        {'username': 'john.doe', 'first_name': 'John', 'last_name': 'Doe', 'email': 'john@company.com'},
        {'username': 'jane.smith', 'first_name': 'Jane', 'last_name': 'Smith', 'email': 'jane@company.com'},
        {'username': 'mike.wilson', 'first_name': 'Mike', 'last_name': 'Wilson', 'email': 'mike@company.com'},
        {'username': 'sarah.brown', 'first_name': 'Sarah', 'last_name': 'Brown', 'email': 'sarah@company.com'},
    ]
    
    for user_data in users_data:
        user, created = User.objects.get_or_create(
            username=user_data['username'],
            defaults=user_data
        )
        if created:
            user.set_password('password123')
            user.save()
            print(f"✓ Created user: {user.username}/password123")
    
    return User.objects.all()

def create_employee_profiles():
    """Create employee profiles linked to users"""
    print("\nCreating employee profiles...")
    
    employees_data = [
        {'user__username': 'john.doe', 'employee_id': 'EMP001', 'department': 'IT Department'},
        {'user__username': 'jane.smith', 'employee_id': 'EMP002', 'department': 'HR Department'},
        {'user__username': 'mike.wilson', 'employee_id': 'EMP003', 'department': 'Finance Department'},
        {'user__username': 'sarah.brown', 'employee_id': 'EMP004', 'department': 'Marketing Department'},
    ]
    
    for emp_data in employees_data:
        try:
            user = User.objects.get(username=emp_data['user__username'])
            employee, created = Employee.objects.get_or_create(
                user=user,
                defaults={
                    'employee_id': emp_data['employee_id'],
                    'department': emp_data['department']
                }
            )
            if created:
                print(f"✓ Created employee profile: {employee.employee_id} - {user.get_full_name()}")
        except User.DoesNotExist:
            print(f"✗ User not found: {emp_data['user__username']}")
    
    return Employee.objects.all()

def create_sample_attendance():
    """Create sample attendance records"""
    print("\nCreating sample attendance records...")
    
    employees = Employee.objects.all()
    today = timezone.localdate()
    
    for employee in employees:
        # Create some random attendance records for the past week
        for i in range(7):
            date = today - timedelta(days=i+1)
            
            # Skip weekends for demo
            if date.weekday() >= 5:  # Saturday (5) and Sunday (6)
                continue
            
            # Randomly mark as present or absent
            import random
            if random.choice([True, True, True, False]):  # 75% chance of being present
                status = Attendance.STATUS_PRESENT
                time = timezone.localtime().replace(
                    hour=random.randint(8, 10),
                    minute=random.randint(0, 59)
                ).time()
            else:
                status = Attendance.STATUS_ABSENT
                time = None
            
            attendance, created = Attendance.objects.get_or_create(
                employee=employee,
                date=date,
                defaults={
                    'time': time,
                    'status': status,
                    'marked_via': 'MANUAL'
                }
            )
            
            if created and status == Attendance.STATUS_PRESENT:
                print(f"✓ Created attendance: {employee.user.get_full_name()} - {date} - {status}")
    
    print(f"\n✓ Sample attendance records created successfully!")

def main():
    """Main setup function"""
    print("Django Attendance Management System - Setup Script")
    print("=" * 50)
    
    try:
        # Create sample users
        users = create_sample_users()
        
        # Create employee profiles
        employees = create_employee_profiles()
        
        # Create sample attendance
        create_sample_attendance()
        
        print("\n" + "=" * 50)
        print("Setup completed successfully!")
        print("\nYou can now:")
        print("1. Run the development server: python manage.py runserver")
        print("2. Access admin panel: http://localhost:8000/admin/")
        print("3. Login with admin/admin123")
        print("4. Access user dashboard: http://localhost:8000/user-dashboard/")
        print("5. Access admin attendance: http://localhost:8000/admin-attendance/")
        
    except Exception as e:
        print(f"\n✗ Error during setup: {str(e)}")
        print("Please make sure Django is properly configured and database is accessible.")

if __name__ == '__main__':
    main()