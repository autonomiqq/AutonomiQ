#!/bin/bash
# Description: Streams active JSON logs across the stack and colors them based on severity using jq.

# Ensure jq is installed
if ! command -v jq &> /dev/null; then
    echo "jq is required to format JSON logs. Please install it."
    exit 1
fi

echo "Tailing all services. Press Ctrl+C to stop..."

docker-compose -f docker-compose.prod.yml logs -f --tail=100 | \
jq -Rr '
    # Parse incoming log lines as JSON if possible
    fromjson? // . as $raw | 
    
    if type == "object" then
        # Colorize severity
        if .level == "ERROR" or .level == "critical" then
            "\u001b[31m" + .level + "\u001b[0m" # Red
        elif .level == "WARNING" or .level == "warn" then
            "\u001b[33m" + .level + "\u001b[0m" # Yellow
        else
            "\u001b[32m" + (.level // "INFO") + "\u001b[0m" # Green
        end
        # Format the actual output string: [LEVEL] event {context}
        as $level_str |
        "[\($level_str)] \(.timestamp // ""): \(.event // "") \(. | del(.level, .timestamp, .event) | tojson)"
    else
        # Not a structlog json string, pass through raw
        $raw
    end
'
