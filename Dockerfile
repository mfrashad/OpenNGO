FROM python:3.12-slim

WORKDIR /app

# Install uv for fast dependency installs
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

# Copy dependency files first (layer cache)
COPY pyproject.toml uv.lock ./

# Install production dependencies
RUN uv sync --frozen --no-dev

# Copy source
COPY src/ src/

# Data directory — Fly volume is mounted at /app/data (matches DB_PATH computed from __file__)
RUN mkdir -p /app/data

EXPOSE 8000

CMD ["uv", "run", "openngo", "serve", "--host", "0.0.0.0", "--port", "8000"]
