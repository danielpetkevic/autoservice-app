<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class EnsureDemoModeSession
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! config('demo.enabled')) {
            return $next($request);
        }

        $expectedDatabase = config('demo.database_name');

        abort_unless(
            is_string($expectedDatabase)
                && $expectedDatabase !== ''
                && DB::connection()->getDatabaseName() === $expectedDatabase,
            503,
            'Demo mode requires its explicitly configured demo database.',
        );

        $cache = Cache::store(config('demo.lock_store'));

        abort_if(
            $cache->get(config('demo.cache_keys.resetting'), false),
            503,
            'Demo data is being restored. Please try again shortly.',
        );

        $user = $request->user();

        if (! $user) {
            return $next($request);
        }

        $demoSession = $request->session()->get('demo');
        $role = is_array($demoSession) ? ($demoSession['role'] ?? null) : null;
        $account = is_string($role) ? config("demo.accounts.{$role}") : null;
        $generation = is_array($demoSession)
            ? ($demoSession['generation'] ?? null)
            : null;
        $sessionEmail = is_array($demoSession)
            ? ($demoSession['email'] ?? null)
            : null;

        $isValidDemoSession = is_string($role)
            && in_array($role, config('demo.allowed_roles'), true)
            && is_array($account)
            && isset($account['email'])
            && is_string($account['email'])
            && is_string($sessionEmail)
            && hash_equals($account['email'], $user->email)
            && hash_equals($user->email, $sessionEmail)
            && $user->hasRole($role)
            && is_string($generation)
            && $generation === $cache->get(
                config('demo.cache_keys.auth_generation'),
            );

        if (! $isValidDemoSession) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->guest(route('login'));
        }

        return $next($request);
    }
}
