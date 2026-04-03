import os
import sys
import django
from django.test import Client
from django.urls import reverse

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ADMS.settings')
django.setup()

from django.contrib.auth.models import User
from accounts.models import Employee

def test_hr_urls():
    client = Client()
    
    # 1. Provide a test user
    admin_user = User.objects.filter(username='admin1').first()
    if not admin_user:
        print("admin1 not found, cannot test!")
        return

    # 2. Log in
    client.force_login(admin_user)
    print("Logged in as admin1")

    # 3. Test URLs
    urls_to_test = [
        'hr_dashboard',
        'hr_employees',
        'hr_attendance',
        'hr_leave_management',
        'hr_departments',
        'hr_payroll',
        'holiday_calendar',
        'holiday_list',
        'hr_recruitment',
        'hr_announcements',
        'hr_performance',
        'hr_reports',
        'hr_settings',
        'hr_shift_management',
        'hr_holiday_calendar',
        'hr_audit_logs',
    ]

    print(f"\nTesting {len(urls_to_test)} HR URLs:")
    print("-" * 50)
    
    for url_name in urls_to_test:
        try:
            url = reverse(url_name)
            response = client.get(url)
            status = response.status_code
            
            status_str = f"[{status}]"
            if status == 200:
                print(f"OK {url_name.ljust(25)} {url.ljust(30)} {status_str}")
            elif status in [301, 302]:
                print(f"-> {url_name.ljust(25)} {url.ljust(30)} {status_str} (Redirects to: {response.url})")
            else:
                print(f"ER {url_name.ljust(25)} {url.ljust(30)} {status_str} (Failed)")
                
        except Exception as e:
            print(f"ERROR: {url_name.ljust(25)} -> {str(e)}")
            
    print("-" * 50)

if __name__ == '__main__':
    test_hr_urls()
