from locust import HttpUser, task, between, LoadTestShape
import random
import uuid

class StudentExamUser(HttpUser):
    wait_time = between(1, 3)

    def on_start(self):
        # Setup session authorization
        self.user_id = str(uuid.uuid4())
        self.client.headers.update({"Authorization": "Bearer TEST_TOKEN"})
    
    @task(1)
    def browse_companies(self):
        # Just looking at available companies
        self.client.get("/api/v1/companies/", name="[GET] /companies/")
        
    @task(3)
    def take_practice_exam(self):
        # Start exam
        company_id = "TCS"
        res = self.client.post("/api/v1/exams/start", json={
            "user_id": self.user_id,
            "company_id": company_id,
            "mode": "practice",
            "duration_mins": 30
        }, name="[POST] /exams/start (Practice)")
        
        if res.status_code == 200:
            session_id = res.json().get("session_id")
            if not session_id:
                return

            # Simulate answering 30 questions
            for _ in range(30):
                question_id = str(uuid.uuid4())
                self.client.post(f"/api/v1/exams/{session_id}/submit-answer", json={
                    "question_id": question_id,
                    "selected_option": random.choice(["A", "B", "C", "D"]),
                    "time_spent_ms": random.randint(5000, 15000)
                }, name="[POST] /exams/{id}/submit-answer")
            
            # Submit test
            self.client.post(f"/api/v1/exams/{session_id}/finish", name="[POST] /exams/{id}/finish")

    @task(1)
    def take_mock_exam(self):
        # Full 110-question simulation
        company_id = "TCS"
        res = self.client.post("/api/v1/exams/start", json={
            "user_id": self.user_id,
            "company_id": company_id,
            "mode": "mock",
            "duration_mins": 115
        }, name="[POST] /exams/start (Mock - 110 Qs)")
        
        if res.status_code == 200:
            session_id = res.json().get("session_id")
            if not session_id:
                return

            for _ in range(110):
                question_id = str(uuid.uuid4())
                self.client.post(f"/api/v1/exams/{session_id}/submit-answer", json={
                    "question_id": question_id,
                    "selected_option": random.choice(["A", "B", "C", "D"]),
                    "time_spent_ms": random.randint(3000, 10000)
                }, name="[POST] /exams/{id}/submit-answer")
            
            self.client.post(f"/api/v1/exams/{session_id}/finish", name="[POST] /exams/{id}/finish")

class AdminUser(HttpUser):
    wait_time = between(2, 5)

    def on_start(self):
        self.client.headers.update({"Authorization": "Bearer ADMIN_TEST_TOKEN"})

    @task(1)
    def generate_questions(self):
        # Stress Ollama endpoint
        self.client.post("/api/v1/admin/ai/generate", json={
            "company": "TCS",
            "section": "Quantitative Aptitude",
            "count": 5
        }, name="[POST] /admin/ai/generate")


class StagedLoadShape(LoadTestShape):
    """
    Phase 1: Ramp 0->100 users over 2m (120s)
    Phase 2: Hold 100 users for 5m (300s) -> Cumulative 420s
    Phase 3: Ramp 100->500 users over 5m (300s) -> Cumulative 720s
    Phase 4: Hold 500 users for 10m (600s) -> Cumulative 1320s
    Phase 5: Ramp down 500->0 over 2m (120s) -> Cumulative 1440s
    """
    
    stages = [
        {"duration": 120, "users": 100, "spawn_rate": 0.83}, 
        {"duration": 420, "users": 100, "spawn_rate": 0.0},
        {"duration": 720, "users": 500, "spawn_rate": 1.33}, 
        {"duration": 1320, "users": 500, "spawn_rate": 0.0},
        {"duration": 1440, "users": 0, "spawn_rate": 4.16},  
    ]

    def tick(self):
        run_time = self.get_run_time()
        for stage in self.stages:
            if run_time < stage["duration"]:
                tick_data = (stage["users"], stage["spawn_rate"])
                return tick_data
        return None
