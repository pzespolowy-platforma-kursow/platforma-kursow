#!/bin/ash

# SIGINT + SIGTERM
term_handler() {
  echo "Otrzymano sygnał zakończenia, zamykanie serwera..."
  kill -TERM $APP_PID 2>/dev/null
  exit 0
}
trap 'term_handler' SIGINT SIGTERM

# Install dependencies if node_modules is missing/empty or required packages are missing
if [ ! -d node_modules ] || [ -z "$(ls -A node_modules 2>/dev/null)" ] || [ ! -d node_modules/dompurify ] || [ ! -d node_modules/react-froala-wysiwyg ] || [ ! -d node_modules/font-awesome ] || [ ! -d node_modules/froala-editor ]; then
  echo "Installing frontend dependencies..."
  npm install
fi

# Uruchomienie aplikacji Node.js
npm run dev &
APP_PID=$!

# Oczekiwanie na zakończenie aplikacji
wait $APP_PID