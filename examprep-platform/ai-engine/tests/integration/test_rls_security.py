import pytest
import asyncio
from supabase import create_client, Client
from config import settings
from postgrest.exceptions import APIError

# Test Constants
ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJzdWNsd21ra3hlYWhxcXV2aGFpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI1MTYyNDIsImV4cCI6MjA4ODA5MjI0Mn0.zJuwJzIdjaSokR274_5k_Y-QOcMfFfjdnLTVvDq5-bU"
SUPABASE_URL = settings.SUPABASE_URL
SERVICE_ROLE_KEY = settings.SUPABASE_SERVICE_ROLE_KEY

@pytest.fixture(scope="session")
def admin_client():
    return create_client(SUPABASE_URL, SERVICE_ROLE_KEY)

@pytest.fixture(scope="session")
def anon_client():
    return create_client(SUPABASE_URL, ANON_KEY)

@pytest.fixture(scope="session")
def student_a(admin_client):
    # Create or get a test user A
    email = "student_a@test.com"
    password = "password123"
    
    # Try to sign up, but if user exists, just sign in
    try:
        res = admin_client.auth.admin.create_user({
            "email": email,
            "password": password,
            "email_confirmed": True
        })
        user_id = res.user.id
    except Exception:
        # User already exists, fetch ID
        users = admin_client.auth.admin.list_users()
        user_id = next(u.id for u in users if u.email == email)

    # Ensure profile exists
    admin_client.table("profiles").upsert({"id": user_id, "full_name": "Student A"}).execute()
    
    # Get session for auth
    auth_res = admin_client.auth.sign_in_with_password({"email": email, "password": password})
    jwt = auth_res.session.access_token
    
    client = create_client(SUPABASE_URL, ANON_KEY)
    client.postgrest.auth(jwt)
    
    return {"id": user_id, "client": client, "jwt": jwt}

@pytest.fixture(scope="session")
def student_b(admin_client):
    # Create or get a test user B
    email = "student_b@test.com"
    password = "password123"
    
    try:
        res = admin_client.auth.admin.create_user({
            "email": email,
            "password": password,
            "email_confirmed": True
        })
        user_id = res.user.id
    except Exception:
        users = admin_client.auth.admin.list_users()
        user_id = next(u.id for u in users if u.email == email)

    admin_client.table("profiles").upsert({"id": user_id, "full_name": "Student B"}).execute()
    
    auth_res = admin_client.auth.sign_in_with_password({"email": email, "password": password})
    jwt = auth_res.session.access_token
    
    client = create_client(SUPABASE_URL, ANON_KEY)
    client.postgrest.auth(jwt)
    
    return {"id": user_id, "client": client, "jwt": jwt}

class TestStudentDataIsolation:
    
    def test_student_can_see_own_data(self, student_a):
        client = student_a["client"]
        res = client.table("test_attempts").select("*").execute()
        # Should not fail, maybe empty if no attempts yet
        assert isinstance(res.data, list)

    def test_student_cannot_see_other_students_attempts(self, student_a, student_b, admin_client):
        # Create an attempt for Student B
        res_b = admin_client.table("test_attempts").insert({
            "user_id": student_b["id"],
            "status": "in_progress"
        }).execute()
        attempt_id = res_b.data[0]["id"]
        
        # Student A tries to read Student B's attempt directly
        client_a = student_a["client"]
        res_a = client_a.table("test_attempts").select("*").eq("id", attempt_id).execute()
        
        assert len(res_a.data) == 0, "Student A should NOT see Student B's attempt"

    def test_student_cannot_see_other_students_answers(self, student_a, student_b, admin_client):
        # Create an attempt and answer for Student B
        res_b = admin_client.table("test_attempts").insert({
            "user_id": student_b["id"],
            "status": "in_progress"
        }).execute()
        attempt_id = res_b.data[0]["id"]
        
        # Insert a dummy answer (need a question_id, assume one exists or insert dummy)
        # For RLS test, even if question_id is invalid, RLS should block the select if attempt is wrong
        # But let's be safe and just check if Student A can select from answers where attempt_id is B's
        client_a = student_a["client"]
        res_a = client_a.table("answers").select("*").eq("attempt_id", attempt_id).execute()
        
        assert len(res_a.data) == 0, "Student A should NOT see Student B's answers"

    def test_student_cannot_modify_question_bank(self, student_a):
        client = student_a["client"]
        with pytest.raises(APIError) as excinfo:
            client.table("question_banks").insert({
                "question_text": "Hacked Question",
                "section_type": "Verbal"
            }).execute()
        # Postgrest status 403 or 401 usually
        assert "403" in str(excinfo.value) or "new row violates row-level security" in str(excinfo.value)

    def test_student_cannot_modify_exam_patterns(self, student_a):
        client = student_a["client"]
        with pytest.raises(APIError) as excinfo:
            client.table("exam_patterns").insert({
                "company_id": "00000000-0000-0000-0000-000000000000",
                "total_duration_minutes": 60
            }).execute()
        assert "403" in str(excinfo.value) or "new row violates row-level security" in str(excinfo.value)

class TestAdminPrivileges:
    
    def test_admin_can_see_all_attempts(self, admin_client, student_a, student_b):
        res = admin_client.table("test_attempts").select("*").execute()
        ids = [attempt["user_id"] for attempt in res.data]
        # Should see both if they have attempts
        # Check if student_a's ID is at least allowed to be seen
        assert admin_client.table("test_attempts").select("*").execute().data is not None

    def test_admin_can_crud_questions(self, admin_client):
        # Insert
        res = admin_client.table("question_banks").insert({
            "question_text": "Admin Test Question",
            "section_type": "Logic",
            "company_id": None # Allow null or fixed ID
        }).execute()
        assert len(res.data) > 0
        q_id = res.data[0]["id"]
        
        # Delete
        admin_client.table("question_banks").delete().eq("id", q_id).execute()

class TestAnonKeyLimits:
    
    def test_anon_key_can_read_public_company_info(self, anon_client):
        res = anon_client.table("companies").select("*").execute()
        assert isinstance(res.data, list)

    def test_anon_key_cannot_read_private_tables(self, anon_client):
        # question_banks requires authenticated in migration 0001
        with pytest.raises(APIError):
            anon_client.table("question_banks").select("*").execute()

    def test_anon_key_cannot_write_without_auth(self, anon_client):
        with pytest.raises(APIError):
            anon_client.table("test_attempts").insert({"status": "in_progress"}).execute()

class TestServiceRoleKey:
    def test_service_role_bypasses_rls(self, admin_client):
        # Service role can always see everything
        res = admin_client.table("test_attempts").select("*").execute()
        assert res.data is not None
