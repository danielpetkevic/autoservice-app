<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class PreventDemoAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        abort_if(
            config('demo.enabled'),
            403,
            'This feature is disabled in demo mode.'
        );

        return $next($request);
    }
}
