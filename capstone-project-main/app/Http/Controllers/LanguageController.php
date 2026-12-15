<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class LanguageController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $data = $request->validate(['locale' => ['required', 'string', Rule::in(['en', 'ar'])]]);
        $request->session()->put('locale', $data['locale']);
        app()->setLocale($data['locale']);

        return response()->noContent()->withCookie(cookie(
            'dealexit_locale', $data['locale'], 60 * 24 * 365, '/', null, $request->isSecure(), true, false, 'lax',
        ));
    }
}
