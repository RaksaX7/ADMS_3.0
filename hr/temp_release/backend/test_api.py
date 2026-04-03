#!/usr/bin/env python
"""
Quick API test script for the HR backend.
Run this after starting the server to verify all endpoints work.
"""
import requests
import json

BASE_URL = "http://localhost:8000/api/v1"

def test_login():
    """Test login endpoint."""
    print("\n🔐 Testing Login...")
    response = requests.post(
        f"{BASE_URL}/auth/login/",
        json={"username": "admin", "password": "admin123"}
    )
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Login successful! User: {data['user']['full_name']}")
        return data['access']
    else:
        print(f"❌ Login failed: {response.status_code}")
        return None

def test_endpoints(token):
    """Test various API endpoints."""
    headers = {"Authorization": f"Bearer {token}"}
    
    tests = [
        ("GET", "/employees/", "Employees list"),
        ("GET", "/employees/stats/", "Employee statistics"),
        ("GET", "/attendance/", "Attendance records"),
        ("GET", "/attendance/summary/", "Attendance summary"),
        ("GET", "/leaves/", "Leave requests"),
        ("GET", "/leaves/stats/", "Leave statistics"),
        ("GET", "/shifts/", "Shifts"),
        ("GET", "/holidays/", "Holidays"),
        ("GET", "/reports/dashboard/", "Dashboard KPIs"),
        ("GET", "/reports/dept-performance/", "Department performance"),
        ("GET", "/audit/", "Audit logs"),
        ("GET", "/notifications/", "Notifications"),
        ("GET", "/settings/profile/", "User profile"),
        ("GET", "/settings/company/", "Company settings"),
    ]
    
    print("\n📡 Testing API Endpoints...\n")
    
    passed = 0
    failed = 0
    
    for method, endpoint, description in tests:
        try:
            response = requests.request(
                method,
                f"{BASE_URL}{endpoint}",
                headers=headers
            )
            if response.status_code in [200, 201]:
                print(f"✅ {description}")
                passed += 1
            else:
                print(f"❌ {description} - Status: {response.status_code}")
                failed += 1
        except Exception as e:
            print(f"❌ {description} - Error: {str(e)}")
            failed += 1
    
    print(f"\n{'='*50}")
    print(f"Results: {passed} passed, {failed} failed")
    print(f"{'='*50}\n")

def main():
    """Run all tests."""
    print("=" * 50)
    print("HR Attendance Dashboard API Test")
    print("=" * 50)
    
    # Test login
    token = test_login()
    
    if token:
        # Test other endpoints
        test_endpoints(token)
        print("✨ API testing complete!")
    else:
        print("❌ Cannot proceed without authentication token")
        print("\nMake sure the Django server is running:")
        print("  cd backend")
        print("  python manage.py runserver 8000")

if __name__ == "__main__":
    try:
        main()
    except requests.exceptions.ConnectionError:
        print("\n❌ Connection Error!")
        print("Make sure the Django server is running on http://localhost:8000")
        print("\nStart the server with:")
        print("  cd backend")
        print("  python manage.py runserver 8000")
