
#!/usr/bin/env bash
set -e

echo "Starting Laravel scheduler..."

exec php artisan schedule:work
