#!/bin/bash

# Start Ollama in the background
ollama serve &

# Wait for Ollama to start
echo "Waiting for Ollama to serve..."
until curl -s http://localhost:11434/api/tags > /dev/null; do
  sleep 2
done

# Pull required models
echo "Pulling llama3.2:3b..."
ollama pull llama3.2:3b

echo "Pulling mistral:7b..."
ollama pull mistral:7b

echo "Pulling codellama:7b..."
ollama pull codellama:7b

echo "Models initialized successfully!"

# Keep the container running by waiting on the background process
wait
