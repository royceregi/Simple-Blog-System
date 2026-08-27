<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsNotRestricted
{
    /**
     * Block restricted accounts from authenticated API actions.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->isRestricted()) {
            abort(403, 'This account has been restricted.');
        }

        return $next($request);
    }
}
