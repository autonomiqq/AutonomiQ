from config import settings
from supabase import create_client

def test_auth():
    print(f"Testing URL: {settings.SUPABASE_URL}")
    s = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)
    try:
        # This will fail because no token provided, but it tests connectivity
        res = s.auth.get_user()
        print("Auth check successful")
        print(res)
    except Exception as e:
        print(f"Auth check (get_user) failed as expected or error: {e}")
        
    try:
        # Try a dummy login
        res = s.auth.sign_in_with_password({"email": "fake@example.com", "password": "password"})
        print("Sign-in response received")
    except Exception as e:
        print(f"Sign-in failed: {e}")

if __name__ == "__main__":
    test_auth()
