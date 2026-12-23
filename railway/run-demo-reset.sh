#!/usr/bin/env bash
set -e

MAX_ATTEMPTS=12
RETRY_DELAY=5

echo "Waiting for MySQL..."

for ((attempt=1; attempt<=MAX_ATTEMPTS; attempt++)); do
    if php artisan migrate:status --no-interaction > /dev/null 2>&1; then
        echo "Database connection established."

        echo "Restoring demo database..."
        exec php artisan demo:reset --no-interaction
    fi

    echo "Database not ready. Attempt $attempt/$MAX_ATTEMPTS."

    if [ "$attempt" -lt "$MAX_ATTEMPTS" ]; then
        sleep "$RETRY_DELAY"
    fi
done

echo "ERROR: Database readiness check failed."
php artisan migrate:status --no-interaction || true

exit 1