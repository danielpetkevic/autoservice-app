
#!/usr/bin/env bash
set -e

echo "Starting Laravel queue worker..."

exec php artisan queue:work database \
    --sleep=3 \
    --tries=3 \
    --timeout=90
