import requests

url = "http://localhost:8000/api/login/"
payload = {
    "username": "HR1",
    "password": "hr123"
}

try:
    response = requests.post(url, json=payload)
    print(response.json())
except Exception as e:
    print(f"Error: {e}")
