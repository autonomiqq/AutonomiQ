#!/bin/bash
# Description: Spits out the complete lifecycle trace for a specific exam session ID

if [ -z "$1" ]; then
    echo "Usage: ./exam-session-trace.sh <SESSION_ID>"
    exit 1
fi

SESSION_ID=$1
echo "Generating chronological timeline for Session ID: $SESSION_ID..."

# We grep across the docker logs specifically for the session UUID
docker-compose -f docker-compose.prod.yml logs ai-engine | \
grep "$SESSION_ID" | \
jq -s 'sort_by(.timestamp) | .[]'
