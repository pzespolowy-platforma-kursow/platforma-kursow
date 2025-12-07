#!/usr/bin/env bash
set -e

cat bazadaych.sql | psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB"
