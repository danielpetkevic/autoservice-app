<?php

use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;

beforeEach(function () {
    config([
        'demo.enabled' => true,
        'demo.database_name' => config(
            'database.connections.'.config('database.default').'.database',
        ),
    ]);
});

test('login screen only advertises demo access when demo mode is enabled', function () {
    config(['demo.enabled' => false]);

    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('auth/login')
            ->where('demoMode', false));
});

test('login screen advertises demo access when demo mode is enabled', function () {
    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('auth/login')
            ->where('demoMode', true));
});

test('demo mode refuses web access when its database is not explicitly identified', function () {
    config(['demo.database_name' => 'not-the-active-demo-database']);

    $this->get(route('login'))
        ->assertServiceUnavailable();
});

test('demo logins authenticate the dedicated verified account for each allowed role', function (string $role) {
    $this->seed(DemoSeeder::class);
    $user = User::query()
        ->where('email', config("demo.accounts.{$role}.email"))
        ->firstOrFail();

    $response = $this->post(route('demo.login'), ['role' => $role]);

    $response->assertRedirect(route('dashboard', absolute: false));
    $this->assertAuthenticatedAs($user);
    $response->assertSessionHas('demo.role', $role);
    $response->assertSessionHas('demo.email', $user->email);
})->with([
    'administrator' => 'admin',
    'mechanic' => 'mechanic',
    'client' => 'client',
]);

test('demo login rejects roles outside the allowlist', function () {
    $this->post(route('demo.login'), ['role' => 'super-admin'])
        ->assertSessionHasErrors('role');

    $this->assertGuest();
});

test('demo login is unavailable when demo mode is disabled', function () {
    config(['demo.enabled' => false]);

    $this->post(route('demo.login'), ['role' => 'admin'])
        ->assertNotFound();

    $this->assertGuest();
});

test('demo mode rejects authenticated accounts without a demo identity', function () {
    $user = User::factory()->admin()->create();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect(route('login'));

    $this->assertGuest();
});

test('demo login attempts are rate limited', function () {
    foreach (range(1, 5) as $attempt) {
        $this->post(route('demo.login'), ['role' => 'admin']);
    }

    $this->post(route('demo.login'), ['role' => 'admin'])
        ->assertTooManyRequests();
});

test('a session cannot keep another identity after its user id is reused', function () {
    $this->seed(DemoSeeder::class);
    $admin = User::query()
        ->where('email', config('demo.accounts.admin.email'))
        ->firstOrFail();
    $generation = 'demo-generation-before-user-id-reuse';

    Cache::store('database')->forever(
        config('demo.cache_keys.auth_generation'),
        $generation,
    );
    DB::table('users')
        ->where('id', $admin->id)
        ->update(['email' => 'replacement@demo.autoservice.test']);
    $replacement = User::query()->findOrFail($admin->id);

    $this->withSession([
        'demo' => [
            'role' => 'admin',
            'email' => $admin->email,
            'generation' => $generation,
        ],
    ])
        ->actingAs($replacement)
        ->get(route('dashboard'))
        ->assertRedirect(route('login'));

    $this->assertGuest();
});
