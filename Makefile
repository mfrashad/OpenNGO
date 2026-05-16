.PHONY: dev

dev:
	@echo "Stopping any existing processes on :8000 and :3010..."
	@lsof -ti :8000 | xargs kill -9 2>/dev/null || true
	@lsof -ti :3010 | xargs kill -9 2>/dev/null || true
	@echo "Starting API on :8000 and web on :3010..."
	@uv run openngo serve --port 8000 & \
	cd web && bun dev --port 3010
