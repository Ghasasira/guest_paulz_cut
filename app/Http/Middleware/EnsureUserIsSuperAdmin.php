<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsSuperAdmin
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Check if user is logged in AND is a super admin
        if ($request->user() && $request->user()->role === 'admin') {
            return $next($request);
        }

        // If not, abort with a 403 Forbidden error
        abort(403, 'Unauthorized action.');
    }
}
