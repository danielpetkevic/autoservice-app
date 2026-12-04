<?php

use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Support\Facades\Cache;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    config([
        'demo.enabled' => true,
        'demo.database_name' => config(
            'database.connections.'.config('database.default').'.database',
        ),
    ]);
});

test('reset refuses to run when demo mode is disabled', function () {
    $user = User::factory()->create();
    config(['demo.enabled' => false]);

    $this->artisan('demo:reset')
        ->assertExitCode(1);

    $this->assertModelExists($user);
});

test('reset refuses to run against a database other than the explicitly named demo database', function () {
    $user = User::factory()->create();
    config(['demo.database_name' => 'not-the-active-demo-database']);

    $this->artisan('demo:reset')
        ->assertExitCode(1);

    $this->assertModelExists($user);
});

test('reset refuses to overlap another reset', function () {
    $user = User::factory()->create();
    $lock = Cache::store('database')->lock(
        config('demo.cache_keys.reset_lock'),
        60,
    );

    expect($lock->get())->toBeTrue();

    $this->artisan('demo:reset')
        ->assertExitCode(1);

    $this->assertModelExists($user);
    $lock->release();
});

test('reset restores the fictional database and invalidates existing demo sessions', function () {
    User::factory()->admin()->create([
        'email' => 'old-account@example.test',
    ]);
    Cache::store('database')->forever(
        config('demo.cache_keys.auth_generation'),
        'generation-before-reset',
    );

    $this->artisan('demo:reset')
        ->assertExitCode(0);

    expect(User::query()->count())->toBe(3)
        ->and(Role::query()->count())->toBe(3)
        ->and(Cache::store('database')->get(
            config('demo.cache_keys.auth_generation'),
        ))->not->toBe('generation-before-reset');

    $this->assertDatabaseMissing('users', [
        'email' => 'old-account@example.test',
    ]);
    $this->assertDatabaseHas('users', [
        'email' => config('demo.accounts.admin.email'),
    ]);
    $this->assertDatabaseHas('roles', ['name' => 'admin']);

    $admin = User::query()
        ->where('email', config('demo.accounts.admin.email'))
        ->firstOrFail();

    expect($admin->email_verified_at)->not->toBeNull()
        ->and($admin->hasRole('admin'))->toBeTrue();
});

test('reset invalidates a live demo session when a user id is reused', function () {
    $this->seed(DemoSeeder::class);
    $admin = User::query()
        ->where('email', config('demo.accounts.admin.email'))
        ->firstOrFail();
    $adminId = $admin->id;

    $this->post(route('demo.login'), ['role' => 'admin'])
        ->assertRedirect(route('dashboard', absolute: false));

    $this->artisan('demo:reset')
        ->assertExitCode(0);

    User::factory()->client()->create([
        'id' => $adminId,
        'email' => 'reused-id@demo.autoservice.test',
    ]);

    $this->get(route('dashboard'))
        ->assertRedirect(route('login'));

    $this->assertGuest();
});
