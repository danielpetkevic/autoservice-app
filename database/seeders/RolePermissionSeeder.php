<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = [
            // Vehicles
            'vehicles.view',
            'vehicles.create',
            'vehicles.update',
            'vehicles.delete',

            // Appointments
            'appointments.view',
            'appointments.create',
            'appointments.update',
            'appointments.cancel',
            'appointments.delete',

            // Repair orders
            'repair_orders.view',
            'repair_orders.create',
            'repair_orders.update',
            'repair_orders.cancel',
            'repair_orders.delete',
            'repair_orders.pay',
            'repair_orders.manage',

            // Users
            // 'users.manage',

            // Service categories
            'service_categories.view',
            'service_categories.manage',

            // Services
            'services.viewActive',
            'services.viewInactive',
            'services.create',
            'services.update',
            'services.delete',

            // Parts

            'parts.view',
            'parts.manage',

            // Payments

            'payments.view',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate([
                'name' => $permission,
                'guard_name' => 'web',
            ]);
        }

        $admin = Role::firstOrCreate([
            'name' => 'admin',
            'guard_name' => 'web',
        ]);

        $mechanic = Role::firstOrCreate([
            'name' => 'mechanic',
            'guard_name' => 'web',
        ]);

        $client = Role::firstOrCreate([
            'name' => 'client',
            'guard_name' => 'web',
        ]);

        // Admin
        $admin->syncPermissions($permissions);

        // Mechanic
        $mechanic->syncPermissions([
            'repair_orders.view',
            'repair_orders.update',
            'service_categories.view',
            'services.viewActive',
            'services.viewInactive',
            'services.update',
            'parts.view',
        ]);

        // Client
        $client->syncPermissions([
            'vehicles.view',
            'vehicles.create',
            'vehicles.update',
            'vehicles.delete',
            'appointments.view',
            'appointments.create',
            'appointments.update',
            'appointments.cancel',
            'repair_orders.view',
            'repair_orders.pay',
            'service_categories.view',
            'services.viewActive',
        ]);

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
