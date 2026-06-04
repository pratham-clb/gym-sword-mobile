import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("EXPO_PUBLIC_BACKEND_URL") or "https://gymsword-mobile.preview.emergentagent.com"
BASE_URL = BASE_URL.rstrip("/")


@pytest.fixture(scope="session")
def base_url():
    return BASE_URL


@pytest.fixture(scope="session")
def api_client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def demo_creds():
    return {"email": "demo@gymsword.com", "password": "demo1234"}


def _register_or_login(api_client, email, password, name="GymSword Demo"):
    r = api_client.post(f"{BASE_URL}/api/auth/login", json={"email": email, "password": password})
    if r.status_code == 200:
        return r.json()
    r = api_client.post(
        f"{BASE_URL}/api/auth/register",
        json={"email": email, "password": password, "name": name},
    )
    r.raise_for_status()
    return r.json()


@pytest.fixture(scope="session")
def demo_token(api_client, demo_creds):
    data = _register_or_login(api_client, demo_creds["email"], demo_creds["password"])
    return data["access_token"]


@pytest.fixture(scope="session")
def auth_headers(demo_token):
    return {"Authorization": f"Bearer {demo_token}", "Content-Type": "application/json"}


@pytest.fixture(scope="session")
def fresh_user(api_client):
    """Register a fresh user for isolated testing."""
    email = f"TEST_user_{uuid.uuid4().hex[:8]}@gymsword-test.com"
    password = "Testpass123"
    r = api_client.post(
        f"{BASE_URL}/api/auth/register",
        json={"email": email, "password": password, "name": "TEST User"},
    )
    r.raise_for_status()
    data = r.json()
    return {
        "email": email,
        "password": password,
        "token": data["access_token"],
        "user": data["user"],
        "headers": {"Authorization": f"Bearer {data['access_token']}", "Content-Type": "application/json"},
    }
