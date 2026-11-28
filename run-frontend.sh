#!/usr/bin/env bash
set -e

cd "$(dirname "$0")/frontend"

echo "=========================================================="
echo " Starting Food Rescue Platform Frontend..."
echo " Web UI: http://localhost:5173"
echo "=========================================================="

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

npm run dev
