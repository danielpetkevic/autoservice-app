<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class DemoLoginController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        abort_unless(config('demo.enabled'), 404);

        $validated = $request->validate([
            'role' => [
                'required',
                'string',
                Rule::in(config('demo.allowed_roles')),
            ],
        ]);

        $role = (string) $validated['role'];
        $account = config("demo.accounts.{$role}");
        abort_unless(is_array($account) && isset($account['email']), 404);

        $cache = Cache::store(config('demo.lock_store'));
        abort_if(
            $cache->get(config('demo.cache_keys.resetting'), false),
            503,
            'Demo data is being restored. Please try again shortly.',
        );

        $user = User::query()
            ->where('email', $account['email'])
            ->firstOrFail();

        abort_unless($user->hasRole($role) && $user->hasVerifiedEmail(), 404);

        $generationKey = config('demo.cache_keys.auth_generation');
        $generation = $cache->get($generationKey);

        if (! is_string($generation) || $generation === '') {
            $generation = (string) Str::uuid();
            $cache->forever($generationKey, $generation);
        }

        Auth::logout();
        $request->session()->invalidate();
        Auth::login($user);
        $request->session()->regenerate();
        $request->session()->put('demo', [
            'role' => $role,
            'email' => $user->email,
            'generation' => $generation,
        ]);

        return redirect()->route('dashboard');
    }
}
