FROM mcr.microsoft.com/devcontainers/typescript-node:1-22-bookworm

RUN apt update && apt install -y sqlite3 pip python3.11-venv chromium
# libnss3 libdbus-1-3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libgtk-3-0 libgbm1 libasound2 mesa-utils

RUN su node -c "npm install -g vite"