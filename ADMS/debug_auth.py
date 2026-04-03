#!/usr/bin/env python
"""
Debug script to check home_view authentication
"""
import os
import sys
import django

# Add the project directory to the Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'ADMS'))

# Set the Django settings module
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ADMS.settings')

# Setup Django
django.setup()

from django.test import Client
from django.contrib.auth.models import User

def debug_home_view():
    """Debug the home_view authentication"""
    print("Debugging home_view authentication...")
    
    # Test 1: Fresh client (no session)
    print("\n1. Testing with fresh client (no session):")
    client = Client()
    response = client.get('/')
    print(f"   Status: {response.status_code}")
    print(f"   Redirect: {response.get('Location', 'None')}")
    
    if response.status_code == 302:
        print("   ✓ CORRECT: Redirected to login page")
    else:
        print("   ✗ ISSUE: Not redirected to login page")
    
    # Test 2: Check if we can access login page
    print("\n2. Testing login page access:")
    response = client.get('/login/')
    print(f"   Status: {response.status_code}")
    
    if response.status_code == 200:
        print("   ✓ Login page accessible")
    else:
        print("   ✗ Login page not accessible")
    
    # Test 3: Test with authenticated user
    print("\n3. Testing with authenticated user:")
    try:
        user = User.objects.get(username='admin1')
        client.force_login(user)
        
        response = client.get('/')
        print(f"   Status: {response.status_code}")
        print(f"   Redirect: {response.get('Location', 'None')}")
        
        if response.status_code == 200:
            print("   ✓ Authenticated user can access dashboard")
        else:
            print("   ✗ Authenticated user cannot access dashboard")
            
    except User.DoesNotExist:
        print("   ✗ admin1 user not found")
    
    print("\nDebug completed!")

if __name__ == '__main__':
    debug_home_view()