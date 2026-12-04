<?php

namespace App\Console\Commands;

use Database\Seeders\DemoSeeder;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Contracts\Cache\LockProvider;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use RuntimeException;

#[Signature('demo:reset')]
#[Description('Restore the dedicated demo database to its initial state')]
class DemoResetCommand extends Command
{
    public function handle(): int
    {
        if (! config('demo.enabled')) {
            $this->error('Demo mode must be enabled before resetting demo data.');

            return self::FAILURE;
        }

        $expectedDatabase = config('demo.database_name');
        $actualDatabase = DB::connection()->getDatabaseName();

        if (! is_string($expectedDatabase)
            || $expectedDatabase === ''
            || $actualDatabase !== $expectedDatabase) {
            $this->error(
                'The active database must exactly match DEMO_DATABASE_NAME.',
            );

            return self::FAILURE;
        }

        $cache = Cache::store(config('demo.lock_store'));
        $lockProvider = $cache->getStore();

        if (! $lockProvider instanceof LockProvider) {
            $this->error('The configured demo cache store does not support locks.');

            return self::FAILURE;
        }

        $lockSeconds = config('demo.lock_seconds');
        $lock = $lockProvider->lock(
            config('demo.cache_keys.reset_lock'),
            $lockSeconds,
        );

        if (! $lock->get()) {
            $this->error('Another demo database reset is already running.');

            return self::FAILURE;
        }

        try {
            $cache->put(
                config('demo.cache_keys.resetting'),
                true,
                now()->addSeconds($lockSeconds),
            );
            $cache->forever(
                config('demo.cache_keys.auth_generation'),
                (string) Str::uuid(),
            );

            DB::transaction(function (): void {
                Schema::disableForeignKeyConstraints();

                try {
                    foreach (config('demo.reset_tables') as $table) {
                        if (Schema::hasTable($table)) {
                            DB::table($table)->delete();
                        }
                    }
                } finally {
                    Schema::enableForeignKeyConstraints();
                }

                $exitCode = Artisan::call('db:seed', [
                    '--class' => DemoSeeder::class,
                    '--force' => true,
                ]);

                if ($exitCode !== self::SUCCESS) {
                    throw new RuntimeException(
                        'The demo seeder did not complete successfully.',
                    );
                }
            });
        } finally {
            $cache->forget(config('demo.cache_keys.resetting'));
            $lock->release();
        }

        $this->info('The demo database has been restored.');

        return self::SUCCESS;
    }
}
