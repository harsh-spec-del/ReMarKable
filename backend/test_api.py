import urllib.request
import json

url = 'http://127.0.0.1:8000/api/login/'
data = json.dumps({'email': 'test@demo.com', 'password': 'test123', 'role': 'Student'}).encode()
headers = {'Content-Type': 'application/json'}
req = urllib.request.Request(url, data=data, headers=headers)

try:
    resp = urllib.request.urlopen(req, timeout=60)
    print("SUCCESS:", resp.read().decode())
except urllib.error.HTTPError as e:
    body = e.read().decode()
    print(f"HTTP Error {e.code}")
    print("Full response body:")
    print(body)
except Exception as e:
    print(f"Error: {type(e).__name__}: {e}")
