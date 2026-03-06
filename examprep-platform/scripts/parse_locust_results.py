import csv
import sys

# Acceptance Criteria Timeouts in MS
TARGETS = {
    '[POST] /exams/{id}/submit-answer': {'p95': 500},
    '[POST] /exams/start (Mock - 110 Qs)': {'p99': 2000},
    '[POST] /admin/ai/generate': {'p95': 30000}
}
MAX_ERROR_RATE = 0.001 # 0.1%

def parse_results(csv_path):
    print(f"Parsing Locust Results: {csv_path}")
    failed = False
    
    total_requests = 0
    total_failures = 0

    try:
        with open(csv_path, mode='r') as file:
            reader = csv.DictReader(file)
            for row in reader:
                name = row['Name']
                if name == 'Aggregated':
                    total_requests = int(row.get('Request Count', 0))
                    total_failures = int(row.get('Failure Count', 0))
                    continue
                
                if name in TARGETS:
                    p95 = float(row.get('95%', 0))
                    p99 = float(row.get('99%', 0))
                    
                    target = TARGETS[name]
                    if 'p95' in target and p95 > target['p95']:
                        print(f"❌ FAILED: {name} | p95 {p95}ms > Target {target['p95']}ms")
                        failed = True
                    elif 'p95' in target:
                        print(f"✅ PASSED: {name} | p95 {p95}ms <= Target {target['p95']}ms")
                        
                    if 'p99' in target and p99 > target['p99']:
                        print(f"❌ FAILED: {name} | p99 {p99}ms > Target {target['p99']}ms")
                        failed = True
                    elif 'p99' in target:
                        print(f"✅ PASSED: {name} | p99 {p99}ms <= Target {target['p99']}ms")

        # Check Error Rate
        error_rate = total_failures / total_requests if total_requests > 0 else 0
        if error_rate > MAX_ERROR_RATE:
            print(f"❌ FAILED: Overall Error Rate {error_rate*100:.2f}% > Target {MAX_ERROR_RATE*100}%")
            failed = True
        else:
            print(f"✅ PASSED: Overall Error Rate {error_rate*100:.2f}% <= Target {MAX_ERROR_RATE*100}%")
            
        if failed:
            print("\n❌ Load Test failed due to missed targets.")
            sys.exit(1)
        else:
            print("\n✅ Load Test passed successfully.")
            sys.exit(0)
            
    except FileNotFoundError:
        print(f"Error: {csv_path} not found.")
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python parse_locust_results.py <path_to_stats.csv>")
        sys.exit(1)
    parse_results(sys.argv[1])
