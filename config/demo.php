<?php

return [
    'enabled' => env('DEMO_MODE', false),
    'database_name' => env('DEMO_DATABASE_NAME'),
    'allowed_roles' => ['admin', 'mechanic', 'client'],
    'lock_store' => 'database',
    'lock_seconds' => 1800,
    'cache_keys' => [
        'reset_lock' => 'demo:database-reset',
        'resetting' => 'demo:database-resetting',
        'auth_generation' => 'demo:auth-generation',
    ],
    'accounts' => [
        'admin' => [
            'name' => 'Demo Administrator',
            'username' => 'demo-admin',
            'email' => 'administrator@demo.autoservice.test',
        ],
        'mechanic' => [
            'name' => 'Demo Mechanic',
            'username' => 'demo-mechanic',
            'email' => 'mechanic@demo.autoservice.test',
        ],
        'client' => [
            'name' => 'Demo Client',
            'username' => 'demo-client',
            'email' => 'client@demo.autoservice.test',
        ],
    ],
    'reset_tables' => [
        'payments',
        'repair_parts',
        'repair_services',
        'repair_orders',
        'appointment_services',
        'appointments',
        'vehicles',
        'services',
        'parts',
        'service_categories',
        'passkeys',
        'password_reset_tokens',
        'model_has_permissions',
        'model_has_roles',
        'sessions',
        'users',
        'jobs',
        'job_batches',
        'failed_jobs',
    ],
    'default_password' => 'Petkevic!&01',
];
