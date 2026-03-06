import asyncio
import aiohttp
import time
import statistics
import uuid
import random

API_URL = "http://localhost:8000/api/v1"
HEADERS = {"Authorization": "Bearer TEST_TOKEN"}
COMPANY_ID = "TCS"
SECTION = "Quantitative Aptitude"

class DBStressTester:
    def __init__(self):
        self.results = {}
        self.session_ids = []

    async def _start_exam(self, session: aiohttp.ClientSession) -> str:
        async with session.post(
            f"{API_URL}/exams/start",
            json={"user_id": str(uuid.uuid4()), "company_id": COMPANY_ID, "mode": "mock", "duration_mins": 60},
            headers=HEADERS
        ) as resp:
            data = await resp.json()
            return data.get("session_id")

    async def setup_sessions(self, count: int):
        print(f"Setting up {count} active exam sessions...")
        async with aiohttp.ClientSession() as session:
            tasks = [self._start_exam(session) for _ in range(count)]
            self.session_ids = [sid for sid in await asyncio.gather(*tasks) if sid]
        print(f"Successfully created {len(self.session_ids)} sessions.")

    async def scenario_concurrent_writes(self, count: int = 500):
        print(f"\n--- SCENARIO 1: {count} Concurrent Writes (Thundering Herd) ---")
        latencies = []
        errors = 0
        
        async def submit_answer(session: aiohttp.ClientSession, session_id: str):
            nonlocal errors
            start = time.time()
            try:
                async with session.post(
                    f"{API_URL}/exams/{session_id}/submit-answer",
                    json={
                        "question_id": str(uuid.uuid4()),
                        "selected_option": random.choice(["A", "B", "C", "D"]),
                        "time_spent_ms": 5000
                    },
                    headers=HEADERS,
                    timeout=5
                ) as resp:
                    if resp.status != 200:
                        errors += 1
            except Exception:
                errors += 1
            latencies.append((time.time() - start) * 1000)

        async with aiohttp.ClientSession() as session:
            tasks = [submit_answer(session, random.choice(self.session_ids)) for _ in range(count)]
            await asyncio.gather(*tasks)

        self._print_metrics(latencies, errors, "Concurrent Writes")

    async def scenario_leaderboard_fanout(self, count: int = 100):
        print(f"\n--- SCENARIO 2: Leaderboard Fanout ({count} simultaneous finishes) ---")
        latencies = []
        errors = 0
        
        async def finish_exam(session: aiohttp.ClientSession, session_id: str):
            nonlocal errors
            start = time.time()
            try:
                async with session.post(f"{API_URL}/exams/{session_id}/finish", headers=HEADERS, timeout=10) as resp:
                    if resp.status != 200:
                        errors += 1
            except Exception:
                errors += 1
            latencies.append((time.time() - start) * 1000)

        finish_sessions = self.session_ids[:count]
        async with aiohttp.ClientSession() as session:
            tasks = [finish_exam(session, sid) for sid in finish_sessions]
            await asyncio.gather(*tasks)

        self._print_metrics(latencies, errors, "Leaderboard Recalculation")

    async def scenario_idempotency(self):
        print(f"\n--- SCENARIO 3: Session State Consistency (Idempotency) ---")
        session_id = random.choice(self.session_ids)
        question_id = str(uuid.uuid4())
        errors = 0
        
        # Fire two completely simultaneous requests with identical payload
        payload = {
            "question_id": question_id,
            "selected_option": "B",
            "time_spent_ms": 5000
        }
        
        async def double_submit(session: aiohttp.ClientSession):
            nonlocal errors
            async with session.post(f"{API_URL}/exams/{session_id}/submit-answer", json=payload, headers=HEADERS) as resp:
                if resp.status != 200:
                    errors += 1
                    
        print("Submitting the exact same question response on two threads simultaneously...")
        async with aiohttp.ClientSession() as session:
            await asyncio.gather(*[double_submit(session) for _ in range(2)])
            
        print(f"Idempotency errors during multi-submit: {errors}")
        print("Note: Validate in database that only ONE row exists for this question_id.")
        
    async def scenario_concurrent_reads(self, count: int = 1000):
        print(f"\n--- SCENARIO 4: Question Bank Reads ({count} Concurrent) ---")
        # Ensure it's cached first
        async with aiohttp.ClientSession() as session:
            await session.get(f"{API_URL}/questions/bank/{COMPANY_ID}/{SECTION}", headers=HEADERS)
            
        latencies = []
        errors = 0
        
        async def read_bank(session: aiohttp.ClientSession):
            nonlocal errors
            start = time.time()
            try:
                async with session.get(f"{API_URL}/questions/bank/{COMPANY_ID}/{SECTION}", headers=HEADERS, timeout=2) as resp:
                    if resp.status != 200:
                        errors += 1
            except Exception:
                errors += 1
            latencies.append((time.time() - start) * 1000)

        async with aiohttp.ClientSession() as session:
            tasks = [read_bank(session) for _ in range(count)]
            await asyncio.gather(*tasks)
            
        self._print_metrics(latencies, errors, "Concurrent Reads (Redis Cache)")

    def _print_metrics(self, latencies: list, errors: int, name: str):
        if not latencies:
            print("No latency data collected.")
            return
            
        avg = sum(latencies) / len(latencies)
        p95 = statistics.quantiles(latencies, n=100)[94] if len(latencies) >= 2 else max(latencies)
        
        print(f"Results for {name}:")
        print(f"  Total Requests: {len(latencies)}")
        print(f"  Error Rate: {(errors / len(latencies)) * 100:.2f}% ({errors} errors)")
        print(f"  Avg Latency: {avg:.2f} ms")
        print(f"  P95 Latency: {p95:.2f} ms")

async def main():
    tester = DBStressTester()
    print("Testing against Target URL: " + API_URL)
    
    # Needs to be large enough for the write array
    await tester.setup_sessions(500)
    
    if not tester.session_ids:
        print("Failed to setup sessions. Is the backend running?")
        return
        
    await tester.scenario_concurrent_writes(500)
    await tester.scenario_idempotency()
    await tester.scenario_concurrent_reads(1000)
    await tester.scenario_leaderboard_fanout(100)

if __name__ == "__main__":
    asyncio.run(main())
