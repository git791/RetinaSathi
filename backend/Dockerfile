FROM containers.mathworks.com/matlab-runtime:r2026a

USER root
ENV DEBIAN_FRONTEND=noninteractive
ENV MATLAB_MODE=compiled

# Optional GitHub Release asset URL containing the compiled MATLAB Python package (.tar.gz or .zip)
# Example: docker build --build-arg ARTIFACTS_URL=https://github.com/git791/RetinaSathi/releases/download/v0.1.0/deployment_artifacts.tar.gz -t netramitra-backend .
ARG ARTIFACTS_URL=""

# Install Python, runtime libs, and curl/unzip for fetching release artifacts
RUN apt-get update && apt-get install -y python3 python3-pip python3-venv libgl1 libglib2.0-0 curl unzip && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt .

RUN python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend application
COPY . /app/

# Fetch compiled MATLAB artifacts from GitHub Release if ARTIFACTS_URL is provided,
# otherwise use local /app/deployment_artifacts/build if present.
RUN if [ -n "$ARTIFACTS_URL" ]; then \
      mkdir -p /app/deployment_artifacts && \
      curl -fSL "$ARTIFACTS_URL" -o /tmp/artifacts.archive && \
      if echo "$ARTIFACTS_URL" | grep -q "\.zip$"; then \
        unzip -q /tmp/artifacts.archive -d /app/deployment_artifacts; \
      else \
        tar -xzf /tmp/artifacts.archive -C /app/deployment_artifacts; \
      fi && \
      rm -f /tmp/artifacts.archive; \
    fi && \
    if [ -d "/app/deployment_artifacts/build" ]; then \
      pip install --no-cache-dir /app/deployment_artifacts/build; \
    else \
      echo "ERROR: Compiled MATLAB build artifacts not found. Pass --build-arg ARTIFACTS_URL=<GitHub Release asset URL> or place build/ in deployment_artifacts/." >&2 && exit 1; \
    fi

EXPOSE 8000
CMD ["python", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
