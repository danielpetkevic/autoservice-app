<?php

use App\Models\Part;
use App\Models\ServiceCategory;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);
});

describe('service category permissions', function () {
    test('admins can create service categories', function () {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->post(route('service_categories.store'), [
                'name' => 'Engine Repair',
                'description' => 'Engine diagnostics and repair',
            ])
            ->assertRedirect(route('service_categories.index'));

        $this->assertDatabaseHas('service_categories', [
            'name' => 'Engine Repair',
            'description' => 'Engine diagnostics and repair',
        ]);
    });

    test('clients cannot create service categories', function () {
        $client = User::factory()->client()->create();

        $this->actingAs($client)
            ->post(route('service_categories.store'), [
                'name' => 'Unauthorized Category',
                'description' => null,
            ])
            ->assertForbidden();

        $this->assertDatabaseMissing('service_categories', [
            'name' => 'Unauthorized Category',
        ]);
    });
});

describe('catalog writes', function () {
    test('admins can create services in a category', function () {
        $admin = User::factory()->admin()->create();
        $category = ServiceCategory::factory()->create();

        $this->actingAs($admin)
            ->post(route('services.store'), [
                'name' => 'Oil Change',
                'description' => 'Replace the engine oil and filter.',
                'category_id' => $category->id,
                'price' => 79.99,
                'duration' => 45,
                'is_active' => true,
            ])
            ->assertRedirect(route('services.index'));

        $this->assertDatabaseHas('services', [
            'name' => 'Oil Change',
            'category_id' => $category->id,
            'price' => 79.99,
            'duration' => 45,
            'is_active' => true,
        ]);
    });

    test('admins can create parts with initial stock', function () {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->post(route('parts.store'), [
                'name' => 'Oil Filter',
                'description' => 'Engine oil filter',
                'sku' => 'OIL-FILTER-12345',
                'price' => 19.99,
            ])
            ->assertRedirect(route('parts.index'));

        $this->assertDatabaseHas('parts', [
            'name' => 'Oil Filter',
            'sku' => 'OIL-FILTER-12345',
            'price' => 19.99,
            'stock_quantity' => 1,
        ]);
    });

    test('admins can update a part without changing its unique sku', function () {
        $admin = User::factory()->admin()->create();
        $part = Part::factory()->create([
            'sku' => 'PART-OIL-12345',
        ]);

        $this->actingAs($admin)
            ->put(route('parts.update', $part), [
                'name' => 'Updated Oil Filter',
                'description' => 'Updated description',
                'sku' => 'PART-OIL-12345',
                'price' => 24.99,
            ])
            ->assertRedirect(route('parts.index'));

        $this->assertDatabaseHas('parts', [
            'id' => $part->id,
            'name' => 'Updated Oil Filter',
            'sku' => 'PART-OIL-12345',
            'price' => 24.99,
        ]);
    });
});
