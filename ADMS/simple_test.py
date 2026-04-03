#!/usr/bin/env python
"""
Simple test script to verify authentication flow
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

def test_authentication_flow():
    """Test the authentication flow"""
    client = Client()
    
    print("Testing authentication flow...")
    
    # Test 1: Unauthenticated user visiting root URL
    print("\n1. Testing unauthenticated user visiting root URL...")
    response = client.get('/')
    print(f"   Status Code: {response.status_code}")
    print(f"   Redirect URL: {response.get('Location', 'No redirect')}")
    
    if response.status_code == 302:
        print("   SUCCESS: Correctly redirected to login page")
    else:
        print("   FAILED: Did not redirect to login page")
    
    # Test 2: Check if login page is accessible
    print("\n2. Testing login page accessibility...")
    response = client.get('/login/')
    print(f"   Status Code: {response.status_code}")
    
    if response.status_code == 200:
        print("   SUCCESS: Login page is accessible")
    else:
        print("   FAILED: Login page is not accessible")
    
    # Test 3: Test with authenticated user
    print("\n3. Testing authenticated user...")
    try:
        user = User.objects.get(username='admin1')
        client.force_login(user)
        
        response = client.get('/')
        print(f"   Status Code: {response.status_code}")
        print(f"   Redirect URL: {response.get('Location', 'No redirect')}")
        
        if response.status_code == 200:
            print("   SUCCESS: Authenticated user can access dashboard")
        else:
            print("   FAILED: Authenticated user cannot access dashboard")
            
    except User.DoesNotExist:
        print("   FAILED: admin1 user not found in database")
    
    print("\nAuthentication flow test completed!")

if __name__ == '__main__':
    test_authentication_flow()