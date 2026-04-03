import requests
import json

BASE_URL = "http://localhost:8000/api/v1"

def test_api():
    print("Testing HR Dashboard API...")
    
    # 1. Login
    print("\n1. Testing Login...")
    login_data = {"username": "admin", "password": "admin123"}
    try:
        response = requests.post(f"{BASE_URL}/auth/login/", json=login_data)
        if response.status_code == 200:
            tokens = response.json()
            access_token = tokens['access']
            print("[OK] Login successful!")
        else:
            print(f"[ERROR] Login failed: {response.status_code} - {response.text}")
            return
    except Exception as e:
        print(f"[ERROR] Login error: {str(e)}")
        return

    headers = {"Authorization": f"Bearer {access_token}"}

    # 2. Test Attendance Summary
    print("\n2. Testing Attendance Summary...")
    try:
        response = requests.get(f"{BASE_URL}/attendance/summary/", headers=headers)
        if response.status_code == 200:
            print(f"[OK] Summary: {json.dumps(response.json(), indent=2)}")
        else:
            print(f"[ERROR] Summary failed: {response.status_code}")
    except Exception as e:
        print(f"[ERROR] Summary error: {str(e)}")

    # 3. Test Employee Stats
    print("\n3. Testing Employee Stats...")
    try:
        response = requests.get(f"{BASE_URL}/employees/stats/", headers=headers)
        if response.status_code == 200:
            print(f"[OK] Stats: {json.dumps(response.json(), indent=2)}")
        else:
            print(f"[ERROR] Stats failed: {response.status_code}")
    except Exception as e:
        print(f"[ERROR] Stats error: {str(e)}")

    # 4. Test Leave Distribution
    print("\n4. Testing Leave Distribution...")
    try:
        response = requests.get(f"{BASE_URL}/leaves/distribution/", headers=headers)
        if response.status_code == 200:
            print(f"[OK] Distribution: {json.dumps(response.json(), indent=2)}")
        else:
            print(f"[ERROR] Distribution failed: {response.status_code}")
    except Exception as e:
        print(f"[ERROR] Distribution error: {str(e)}")

if __name__ == "__main__":
    test_api()
