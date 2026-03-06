# scripts/healthcheck.ps1
Write-Host "┌─────────────────────────────┐" -ForegroundColor Cyan
Write-Host "│  EXAM PLATFORM HEALTH CHECK │" -ForegroundColor Cyan
Write-Host "└─────────────────────────────┘" -ForegroundColor Cyan

# Docker
$dockerPs = docker ps --format "{{.Names}}"
$required = "ai-engine", "exam-engine", "ollama", "nginx", "frontend", "redis"
$found = 0
foreach ($r in $required) { if ($dockerPs -match $r) { $found++ } }

if ($found -ge 5) { 
    Write-Host "✓ Docker: $found/6 containers running" -ForegroundColor Green 
} else { 
    Write-Host "✗ Docker: $found/6 containers running" -ForegroundColor Red 
}

# Frontend
try {
    $resp = Invoke-WebRequest -Uri "http://localhost:3050" -Method Head -ErrorAction Stop -TimeoutSec 5
    Write-Host "✓ Frontend: $($resp.StatusCode) OK" -ForegroundColor Green
} catch {
    Write-Host "✗ Frontend: Connection Failed" -ForegroundColor Red
}

# Backend
try {
    $resp = Invoke-RestMethod -Uri "http://localhost:8000/health" -Method Get
    if ($resp.status -eq "healthy") {
        Write-Host "✓ Backend: healthy" -ForegroundColor Green
    } else {
        Write-Host "⚠ Backend: unhealthy" -ForegroundColor Yellow
        Write-Host "  Dependencies: $(($resp.dependencies | ConvertTo-Json -Compress) -replace '\"','')"
    }
} catch {
    Write-Host "✗ Backend: API Offline" -ForegroundColor Red
}

# Ollama
try {
    $resp = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method Get
    Write-Host "✓ Ollama: API Responsive" -ForegroundColor Green
} catch {
    Write-Host "✗ Ollama: Offline" -ForegroundColor Red
}

Write-Host "`nSmoke Test Complete." -ForegroundColor Cyan
