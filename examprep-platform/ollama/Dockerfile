FROM ollama/ollama:latest

# Copy the initialization script
COPY init-models.sh /init-models.sh
RUN chmod +x /init-models.sh

# Set the entrypoint to our script
ENTRYPOINT ["/usr/bin/bash", "/init-models.sh"]
