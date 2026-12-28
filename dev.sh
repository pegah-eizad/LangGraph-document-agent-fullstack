#!/bin/bash
set -e
cd "$(dirname "$0")"
trap 'kill $(jobs -p) 2>/dev/null' EXIT
.venv/bin/python -m uvicorn backend.app:app --port 8010 --reload --reload-dir backend --reload-dir src &
(cd frontend && exec node_modules/.bin/vite --strictPort) &
wait
