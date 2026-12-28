<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $cookieLocale = $request->cookie('dealexit_locale');
        $sessionLocale = $request->session()->get('locale');
        $locale = in_array($cookieLocale, ['en', 'ar'], true) ? $cookieLocale : $sessionLocale;
        $chosen = in_array($locale, ['en', 'ar'], true);
        app()->setLocale($chosen ? $locale : 'en');
        $request->attributes->set('localeChosen', $chosen);

        $response = $next($request);
        $response->headers->set('Content-Language', app()->getLocale());

        return $response;
    }
}
