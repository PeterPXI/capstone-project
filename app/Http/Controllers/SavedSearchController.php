<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class SavedSearchController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->is_buyer, 403);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'criteria.search' => ['nullable', 'string', 'max:120'],
            'criteria.location' => ['nullable', 'string', 'max:120'],
            'criteria.category' => ['nullable', 'string', 'exists:business_categories,slug'],
            'criteria.min_price' => ['nullable', 'numeric', 'min:0'],
            'criteria.max_price' => ['nullable', 'numeric', 'min:0', 'gte:criteria.min_price'],
            'criteria.min_revenue' => ['nullable', 'numeric', 'min:0'],
            'criteria.max_revenue' => ['nullable', 'numeric', 'min:0', 'gte:criteria.min_revenue'],
            'criteria.min_profit' => ['nullable', 'numeric', 'between:-9999999999999,9999999999999'],
            'criteria.max_profit' => ['nullable', 'numeric', 'between:-9999999999999,9999999999999', 'gte:criteria.min_profit'],
            'criteria.currency' => ['nullable', 'required_with:criteria.min_price,criteria.max_price,criteria.min_revenue,criteria.max_revenue,criteria.min_profit,criteria.max_profit', 'string', 'regex:/^[A-Z]{3}$/'],
            'criteria.sort' => ['nullable', 'in:newest,price_low,price_high,profit_high'],
        ]);

        abort_if($request->user()->savedSearches()->count() >= 30, 429, 'You can save up to 30 searches.');
        $criteria = array_filter($data['criteria'] ?? [], fn ($value) => $value !== null && $value !== '');
        if (! empty($criteria['currency'])) {
            $criteria['currency'] = strtoupper($criteria['currency']);
        }
        $request->user()->savedSearches()->create(['name' => $data['name'], 'criteria' => $criteria]);

        return back()->with('success', __('The search was saved to your account.'));
    }

    public function destroy(Request $request, int $savedSearch): RedirectResponse
    {
        $request->user()->savedSearches()->whereKey($savedSearch)->delete();

        return back()->with('success', __('The saved search was removed.'));
    }
}
