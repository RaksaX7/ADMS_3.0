import requests

url = "http://localhost:8000/api/admin/login/"
payload = {
    "username": "admin",
    "password": "admin123"
}

try:
    response = requests.post(url, json=payload)
    print(f"Status: {response.status_code}")
    print(response.json())
except Exception as e:
    print(f"Error: {e}")
