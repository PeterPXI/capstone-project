<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\BusinessCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CategoryManagementController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->is_admin, 403);

        return Inertia::render('Admin/Categories/Index', [
            'categories' => BusinessCategory::query()->withCount('listings')->orderBy('sort_order')->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->is_admin, 403);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100', 'unique:business_categories,name'],
            'description' => ['nullable', 'string', 'max:2000'],
        ]);
        $slug = Str::slug($data['name']);
        $slug = $slug !== '' ? $slug : 'category';
        $slug = Str::limit($slug, 110, '').'-'.Str::lower(Str::random(5));

        $category = BusinessCategory::query()->create([...$data, 'slug' => $slug]);
        AuditLog::query()->create([
            'actor_id' => $request->user()->id,
            'action' => 'category_created',
            'subject_type' => BusinessCategory::class,
            'subject_id' => $category->id,
            'metadata' => ['name' => $category->name],
            'created_at' => now(),
        ]);

        return back()->with('success', __('The category was created.'));
    }

    public function toggle(Request $request, BusinessCategory $category): RedirectResponse
    {
        abort_unless($request->user()->is_admin, 403);
        $category->update(['is_active' => ! $category->is_active]);
        AuditLog::query()->create([
            'actor_id' => $request->user()->id,
            'action' => $category->is_active ? 'category_activated' : 'category_deactivated',
            'subject_type' => BusinessCategory::class,
            'subject_id' => $category->id,
            'metadata' => ['name' => $category->name],
            'created_at' => now(),
        ]);

        return back()->with('success', __('The category visibility was updated.'));
    }
}
