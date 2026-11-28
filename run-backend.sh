#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR/backend"

mkdir -p data

echo "=========================================================="
echo " Starting Food Rescue Platform Backend..."
echo " Port: 8085"
echo " Database: H2 MySQL-compatible mode"
echo " Swagger UI: http://localhost:8085/swagger-ui.html"
echo "=========================================================="

if [ -f "$DIR/tools/apache-maven-3.9.6/bin/mvn" ]; then
    MVN_CMD="$DIR/tools/apache-maven-3.9.6/bin/mvn"
elif command -v mvn &> /dev/null; then
    MVN_CMD="mvn"
else
    echo "Error: Maven not found."
    exit 1
fi

exec "$MVN_CMD" spring-boot:run
