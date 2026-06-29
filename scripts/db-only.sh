#!/usr/bin/env bash
#
# Starts ONLY the Postgres database container, so you can run the backend and
# frontend locally against it (the "DB in Docker, apps on host" workflow).
#
set -euo pipefail

cd "$(dirname "$0")/.."

echo "Starting Postgres (db service) only..."
docker compose up -d db

echo
echo "Postgres is available on localhost:5432"
echo "  database: ${POSTGRES_DB:-banking}"
echo "  username: ${POSTGRES_USER:-banking}"
echo "  password: ${POSTGRES_PASSWORD:-banking}"
echo
echo "Now run the apps locally:"
echo "  Backend : cd backend  && ./mvnw spring-boot:run"
echo "  Frontend: cd frontend && npm install && npm start   (http://localhost:4200)"
echo
echo "Stop the database with: docker compose stop db"
