
#!/usr/bin/env bash
set -e

echo "Checking database configuration..."

for variable in DB_HOST DB_PORT DB_DATABASE DB_USERNAME DB_PASSWORD; do
    if [ -z "${!variable:-}" ]; then
        echo "ERROR: $variable is missing or empty."
        exit 1
    fi
done

echo "Clearing cached configuration..."
php artisan config:clear

echo "Running database migrations..."
php artisan migrate --force

echo "Database migrations completed."
