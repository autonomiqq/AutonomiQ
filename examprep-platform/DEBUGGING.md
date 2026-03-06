# Platform Incident Runbook & Debugging

This document provides exact steps to quickly triage and resolve common issues across the ExamPrep Platform using the custom toolset provided in `scripts/`.

## 1. Triage Commands 

Always start by isolating the problem layer (Frontend, Backend, Database, AI).

- **Continuously Monitor the Grid**:
  ```bash
  ./scripts/tail-logs.sh
  ```
- **Find recent crashes** (Last 60 minutes):
  ```bash
  ./scripts/grep-errors.sh
  ```
- **Trace a single student's exact interaction**:
  If a student complains about exam `session_id: abc-123`:
  ```bash
  ./scripts/exam-session-trace.sh abc-123
  ```

---

## 2. Common Scenarios

### 🔴 "The Frontend crashed or showed a blank screen"
**Diagnosis**: A React component threw an unhandled exception.
**Action**:
1. Do not ask the user for browser console logs immediately. Our `<ErrorBoundary>` has already submitted it.
2. Run `./scripts/grep-errors.sh`. Look for `FRONTEND_CRASH`.
3. Read the `componentStack` inside the JSON payload to pinpoint exactly which React file threw the error.

### 🔴 "Exam won't start" / "Stuck on loading"
**Diagnosis**: The backend cannot initialize the pattern or the database is rejecting writes.
**Action**:
1. Check the frontend console for a 500 error on `POST /api/v1/exams/start`.
2. Inspect `tail-logs.sh` for an `ERROR` trace originating from `main.py` Unhandled Exception.
3. Check Supabase RLS policies. Did you recently add a table without granting `anon` or authenticated Roles write access?

### 🔴 "Score is calculated incorrectly"
**Diagnosis**: The ExamSessionManager or RPC calculating scores is misaligned with the difficulty rating.
**Action**:
1. Execute the trace script: `./scripts/exam-session-trace.sh <SESSION_ID>`
2. Follow the chronological transition logs. You will see every `ANSWER_SUBMITTED` trace containing `is_correct` and `time_spent`. 
3. Verify if `EXAM_FINISHED` output logs matching aggregated scores. If not, the internal calculation in `ResultsGenerator` is bugged.

### 🔴 "Ollama is generating garbage/bad questions"
**Diagnosis**: AI degradation or model parameter hallucination.
**Action**:
1. Log into the admin portal locally or use Postman.
2. Hit the debug endpoint: `GET /api/v1/debug/ollama/last-generation`
3. Hit the admin trace for the session: `GET /api/v1/debug/exam/<SESSION_ID>`
4. Look at the `AI_GENERATION` traces in `tail-logs.sh` to see latency and model fallback logic. 
5. Adjust system prompts in `ollama_client.py` and restart the core services.

### 🔴 "Student data is missing from leaderboard"
**Diagnosis**: Background buffer insert failures.
**Action**:
1. Look for `Failed to bulk insert answers` inside `tail-logs.sh`. 
2. Verify Redis cache isn't stale using: `GET /api/v1/debug/redis/session/<SESSION_ID>`.
3. Check `scripts/analyze_db_bottlenecks.py` to see if Supabase is rejecting batch queries under load.
