#!/usr/bin/env bash
set -e

# Configure this Railway Cron service with: 0 */3 * * *
exec php artisan demo:reset --no-interaction
