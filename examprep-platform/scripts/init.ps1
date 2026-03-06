
# Configuration
$OLLAMA_HOST = "http://localhost:11434"
$MODELS = @("llama2", "codellama", "neural-chat")

Write-Host "🚀 Initializing ExamPrep Platform Environment..." -ForegroundColor Cyan

# 1. Pull Ollama Models if not present
Write-Host "🤖 Checking Ollama models..."
foreach ($model in $MODELS) {
    try {
        $tags = Invoke-RestMethod -Uri "$OLLAMA_HOST/api/tags" -ErrorAction Stop
        $exists = $tags.models | Where-Object { $_.name -like "*$model*" }
        
        if (-not $exists) {
            Write-Host "📥 Pulling $model... This may take a few minutes." -ForegroundColor Yellow
            $body = @{ name = $model } | ConvertTo-Json
            Invoke-RestMethod -Uri "$OLLAMA_HOST/api/pull" -Method Post -Body $body -ContentType "application/json"
        } else {
            Write-Host "✅ Model $model already exists." -ForegroundColor Green
        }
    } catch {
        Write-Host "❌ Could not connect to Ollama at $OLLAMA_HOST. Ensure the container is running." -ForegroundColor Red
        break
    }
}

Write-Host "✨ Initialization complete!" -ForegroundColor Cyan
