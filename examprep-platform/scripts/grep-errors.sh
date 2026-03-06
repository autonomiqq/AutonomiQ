#!/bin/bash
# Description: Dumps all ERROR structured logs from the last hour

echo "Scanning for exceptions and ERROR level anomalies in the last hour..."

docker-compose -f docker-compose.prod.yml logs --since 1h ai-engine | \
grep -E '("level":"ERROR"|"level": "error")' | \
jq '.'
