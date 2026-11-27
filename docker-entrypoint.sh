#!/bin/sh
set -e

echo "[entrypoint] Applying database migrations..."
./node_modules/.bin/prisma migrate deploy

echo "[entrypoint] Starting Aegis Cyber on port ${PORT:-3000}..."
exec npm start
