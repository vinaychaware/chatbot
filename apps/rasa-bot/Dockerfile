FROM rasa/rasa:3.6.4-full

WORKDIR /app

USER root

# Install system dependencies
RUN apt-get update && apt-get install -y \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy Rasa files
COPY . .

# Switch back to rasa user
USER 1001

# Train the model
RUN rasa train --force

# Expose port
EXPOSE 5005

# Default command
CMD ["rasa", "run", "--enable-api", "--cors", "*", "--debug"]