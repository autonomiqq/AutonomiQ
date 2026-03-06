import requests
import socket
import time
import json
import os
import subprocess

def check_docker():
    try:
        result = subprocess.run(["docker", "ps", "--format", "{{.Names}}"], capture_output=True, text=True)
        containers = result.stdout.splitlines()
        required = ["ai-engine", "exam-engine", "ollama", "nginx", "frontend", "redis"]
        status = {}
        found_count = 0
        for req in required:
            found = any(req in c for c in containers)
            status[req] = "running" if found else "stopped"
            if found: found_count += 1
        return {"status": "ok" if found_count >= len(required)-1 else "warning", "running_count": found_count, "details": status}
    except Exception as e:
        return {"status": "error", "message": str(e)}

def check_url(url, timeout=5):
    start = time.time()
    try:
        resp = requests.get(url, timeout=timeout)
        elapsed = (time.time() - start) * 1000
        return {"status": "ok" if resp.status_code == 200 else "failed", "code": resp.status_code, "elapsed_ms": round(elapsed, 2)}
    except Exception as e:
        return {"status": "error", "message": str(e)}

def run_healthcheck():
    report = {
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "platform": "ExamPrep",
        "results": {}
    }

    # 1. Docker
    report["results"]["docker"] = check_docker()

    # 2. Frontend
    report["results"]["frontend"] = check_url("http://localhost:3050")

    # 3. Backend (Deep Check)
    backend_health = check_url("http://localhost:8000/health")
    if backend_health["status"] == "ok":
        try:
            # Fetch detailed dependencies from backend
            resp = requests.get("http://localhost:8000/health")
            backend_health["details"] = resp.json()
        except:
            pass
    report["results"]["backend"] = backend_health

    # Summary
    success_count = sum(1 for r in report["results"].values() if r.get("status") == "ok")
    report["summary"] = {
        "total_checks": len(report["results"]),
        "passed": success_count,
        "status": "PASS" if success_count == len(report["results"]) else "FAIL"
    }

    return report

if __name__ == "__main__":
    print(json.dumps(run_healthcheck(), indent=2))
