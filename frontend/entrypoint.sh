#!/bin/ash

# SIGINT + SIGTERM
term_handler() {
  echo "Otrzymano sygnał zakończenia, zamykanie serwera..."
  kill -TERM $APP_PID 2>/dev/null
  exit 0
}
trap 'term_handler' SIGINT SIGTERM

# Uruchomienie aplikacji Node.js
npm run preview &
APP_PID=$!

# Oczekiwanie na zakończenie aplikacji
wait $APP_PID