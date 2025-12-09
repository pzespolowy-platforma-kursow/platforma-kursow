#!/bin/sh

# Simple entrypoint: run dev server and forward SIGINT/SIGTERM to child
trap 'kill "$APP_PID" 2>/dev/null; exit 0' INT TERM

npm run dev &
APP_PID=$!

wait "$APP_PID"