#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "=============================================="
echo "  Starting Portfolio Full-Stack Application"
echo "=============================================="

# Check Node.js & npm
if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "Error: Node.js and npm are required. Please install them first."
  exit 1
fi

# Install dependencies if node_modules are missing
if [ ! -d "$ROOT_DIR/backend/node_modules" ]; then
  echo "Installing backend dependencies..."
  npm --prefix "$ROOT_DIR/backend" install
fi

if [ ! -d "$ROOT_DIR/frontend/node_modules" ]; then
  echo "Installing frontend dependencies..."
  npm --prefix "$ROOT_DIR/frontend" install
fi

# Warn if backend/.env is missing
if [ ! -f "$ROOT_DIR/backend/.env" ]; then
  echo "Warning: backend/.env not found. Using default environment fallbacks."
  echo "See docs/HOW_TO_START.md for environment variable configuration."
fi

BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
  echo ""
  echo "Shutting down Portfolio services..."
  if [ -n "$BACKEND_PID" ] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill "$BACKEND_PID" 2>/dev/null || true
  fi
  if [ -n "$FRONTEND_PID" ] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
    kill "$FRONTEND_PID" 2>/dev/null || true
  fi
  wait 2>/dev/null || true
  echo "Stopped."
}

trap cleanup INT TERM EXIT

echo "Starting Backend (http://localhost:5000)..."
npm --prefix "$ROOT_DIR/backend" run dev &
BACKEND_PID=$!

echo "Starting Frontend (http://localhost:5173)..."
npm --prefix "$ROOT_DIR/frontend" run dev &
FRONTEND_PID=$!

echo ""
echo "Both services are running:"
echo "  - Frontend: http://localhost:5173"
echo "  - Backend:  http://localhost:5000"
echo "  - API Docs: http://localhost:5000/api/docs"
echo "Press Ctrl+C to stop both."

wait "$BACKEND_PID" "$FRONTEND_PID"
