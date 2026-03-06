import time
from locust import HttpUser, task, between

class ExamStudentUser(HttpUser):
    wait_time = test_wait_time = between(1, 5)

    def on_start(self):
        """Called when a user is spawned - initiate a session."""
        res = self.client.post("/api/v1/exams/start", json={
            "company_id": "tcs_2024",
            "user_id": f"load_test_user_{time.time()}"
        })
        self.session_id = res.json().get("session_id")

    @task(3)
    def answer_random_question(self):
        """Simulate answering questions at regular intervals."""
        if hasattr(self, 'session_id'):
            self.client.post(f"/api/v1/exams/session/{self.session_id}/answer", json={
                "question_id": "q_load_perf",
                "answer": "Option A",
                "time_taken": 20
            })

    @task(1)
    def check_rankings(self):
        """Simulate checking the leaderboard while taking an exam."""
        self.client.get("/api/v1/analytics/rankings")

    @task(1)
    def request_explanation(self):
        """Simulate AI explanation streaming (heavy load on Ollama)."""
        self.client.get("/api/v1/exams/explain/q_load_perf")
