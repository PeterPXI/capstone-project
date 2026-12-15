<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBusinessListingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->is_seller === true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:8', 'max:160'],
            'category_id' => ['required', 'integer', Rule::exists('business_categories', 'id')->where('is_active', true)],
            'description' => ['required', 'string', 'min:40', 'max:12000'],
            'city' => ['required', 'string', 'max:120'],
            'region' => ['nullable', 'string', 'max:120'],
            'country_code' => ['required', 'string', 'size:2', 'alpha'],
            'is_remote' => ['sometimes', 'boolean'],
            'asking_price' => ['required', 'numeric', 'gt:0', 'max:9999999999999'],
            'currency_code' => ['required', 'string', 'regex:/^[A-Z]{3}$/'],
            'monthly_revenue' => ['nullable', 'numeric', 'min:0', 'max:9999999999999'],
            'monthly_expenses' => ['nullable', 'numeric', 'min:0', 'max:9999999999999'],
            'business_age_years' => ['nullable', 'integer', 'min:0', 'max:150'],
            'reason_for_exit' => ['nullable', 'string', 'max:3000'],
            'assets_summary' => ['nullable', 'string', 'max:5000'],
            'action' => ['required', 'in:draft,submit'],
            'images' => ['sometimes', 'array', 'max:8'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:8192'],
        ];
    }

    public function listingAttributes(): array
    {
        $data = $this->validated();
        $revenue = $data['monthly_revenue'] ?? null;
        $expenses = $data['monthly_expenses'] ?? null;

        return [
            'category_id' => $data['category_id'],
            'title' => $data['title'],
            'description' => $data['description'],
            'city' => $data['city'],
            'region' => $data['region'] ?? null,
            'country_code' => strtoupper($data['country_code']),
            'is_remote' => $this->boolean('is_remote'),
            'asking_price' => $data['asking_price'],
            'currency_code' => strtoupper($data['currency_code']),
            'monthly_revenue' => $revenue,
            'monthly_expenses' => $expenses,
            'monthly_net_profit' => $revenue !== null && $expenses !== null ? round((float) $revenue - (float) $expenses, 2) : null,
            'business_age_years' => $data['business_age_years'] ?? null,
            'reason_for_exit' => $data['reason_for_exit'] ?? null,
            'assets_summary' => $data['assets_summary'] ?? null,
        ];
    }
}
