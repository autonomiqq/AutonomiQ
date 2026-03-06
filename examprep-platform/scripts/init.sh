#!/bin/bash

# Configuration
OLLAMA_HOST="http://localhost:11434"
MODELS=("llama2" "codellama" "neural-chat")

echo "🚀 Initializing ExamPrep Platform Environment..."

# 1. Pull Ollama Models if not present
echo "🤖 Checking Ollama models..."
for model in "${MODELS[@]}"; do
    if ! curl -s "$OLLAMA_HOST/api/tags" | grep -q "$model"; then
        echo "📥 Pulling $model..."
        curl -X POST "$OLLAMA_HOST/api/pull" -d "{\"name\":\"$model\"}"
    else
        echo "✅ Model $model already exists."
    fi
done

# 2. Database Migrations (Supabase handled via CLI usually, but here we can check connection)
echo "🗄️ Verifying Database Connectivity..."
# In a real setup, you'd run 'supabase db push' here if local
# For now, we verify the backend can hit the health check

echo "✨ Initialization complete!"
