<?php

namespace App\Http\Controllers;

use App\Models\Deal;
use App\Models\DealDocument;
use App\Models\DealDocumentAccessLog;
use App\Models\DealTask;
use App\Notifications\MarketplaceActivityNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DealWorkspaceController extends Controller
{
    public function show(Request $request, Deal $deal): Response
    {
        $this->authorizeParty($request, $deal);
        $deal->load([
            'listing:id,slug,title',
            'buyer:id,name',
            'seller:id,name',
            'tasks.creator:id,name',
            'tasks.assignee:id,name',
            'documents.uploader:id,name',
        ]);

        return Inertia::render('Deals/Workspace', [
            'deal' => [
                'id' => $deal->id,
                'title' => $deal->listing->title,
                'status' => $deal->status,
                'buyer' => ['id' => $deal->buyer_id, 'name' => $deal->buyer->name],
                'seller' => ['id' => $deal->seller_id, 'name' => $deal->seller->name],
                'tasks' => $deal->tasks->map(fn (DealTask $task) => [
                    'id' => $task->id,
                    'title' => $task->title,
                    'description' => $task->description,
                    'status' => $task->status,
                    'dueAt' => $task->due_at?->toDateString(),
                    'assignedTo' => $task->assigned_to,
                    'assignee' => $task->assignee?->name,
                    'createdBy' => $task->creator?->name ?? 'DealExit',
                ]),
                'documents' => $deal->documents->map(fn (DealDocument $document) => [
                    'id' => $document->id,
                    'name' => $document->original_name,
                    'sizeBytes' => $document->size_bytes,
                    'mimeType' => $document->mime_type,
                    'uploadedBy' => $document->uploader?->name ?? 'DealExit',
                    'createdAt' => $document->created_at->toDateTimeString(),
                    'downloadUrl' => route('deals.documents.download', $document),
                ]),
            ],
            'currentUserId' => $request->user()->id,
        ]);
    }

    public function storeTask(Request $request, Deal $deal): RedirectResponse
    {
        $this->authorizeParty($request, $deal);
        abort_unless(in_array($deal->status, ['in_progress', 'due_diligence', 'agreement', 'closing'], true), 409);

        $data = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:3000'],
            'due_at' => ['nullable', 'date'],
            'assigned_to' => ['nullable', 'integer', 'in:'.$deal->buyer_id.','.$deal->seller_id],
        ]);

        $task = $deal->tasks()->create([
            ...$data,
            'created_by' => $request->user()->id,
            'status' => 'open',
        ]);
        $deal->events()->create([
            'actor_id' => $request->user()->id,
            'status' => 'task_created',
            'summary' => 'A shared task was added: '.$task->title,
        ]);
        $this->notifyOtherParty($deal, $request->user()->id, 'deal_task', 'A deal task was added', 'A task was added to :listing.');

        return back()->with('success', __('The shared task was added.'));
    }

    public function updateTask(Request $request, Deal $deal, DealTask $task): RedirectResponse
    {
        $this->authorizeParty($request, $deal);
        abort_unless(in_array($deal->status, ['in_progress', 'due_diligence', 'agreement', 'closing'], true), 409);
        abort_unless($task->deal_id === $deal->id, 404);
        $data = $request->validate(['status' => ['required', 'in:open,in_progress,completed']]);

        $task->update([
            'status' => $data['status'],
            'completed_at' => $data['status'] === 'completed' ? now() : null,
        ]);
        $deal->events()->create([
            'actor_id' => $request->user()->id,
            'status' => 'task_'.$data['status'],
            'summary' => 'The task "'.$task->title.'" was marked '.$data['status'].'.',
        ]);
        $this->notifyOtherParty($deal, $request->user()->id, 'deal_task', 'A deal task changed', 'A task on :listing was marked :status.', ['status' => $data['status']]);

        return back()->with('success', __('The task status was updated.'));
    }

    public function uploadDocument(Request $request, Deal $deal): RedirectResponse
    {
        $this->authorizeParty($request, $deal);
        abort_unless(in_array($deal->status, ['in_progress', 'due_diligence', 'agreement', 'closing'], true), 409);
        $data = $request->validate([
            'document' => ['required', 'file', 'max:20480', 'mimes:pdf,doc,docx,xls,xlsx,csv,jpg,jpeg,png'],
        ]);

        $file = $data['document'];
        $path = $file->store("deals/{$deal->id}", 'local');
        abort_if($path === false, 500, __('The document could not be stored.'));

        $originalName = basename(str_replace('\\', '/', $file->getClientOriginalName()));
        $originalName = preg_replace('/[\x00-\x1F\x7F]/u', '', $originalName) ?: 'deal-document';
        $document = $deal->documents()->create([
            'uploaded_by' => $request->user()->id,
            'path' => $path,
            'original_name' => Str::limit($originalName, 180, ''),
            'mime_type' => $file->getMimeType(),
            'size_bytes' => $file->getSize(),
        ]);
        DealDocumentAccessLog::query()->create([
            'deal_document_id' => $document->id,
            'user_id' => $request->user()->id,
            'action' => 'uploaded',
        ]);
        $deal->events()->create([
            'actor_id' => $request->user()->id,
            'status' => 'document_uploaded',
            'summary' => 'A shared document was uploaded: '.$document->original_name,
        ]);
        $this->notifyOtherParty($deal, $request->user()->id, 'deal_document', 'A deal document was uploaded', 'A document was shared in the deal for :listing.');

        return back()->with('success', __('The document was added to the private deal workspace.'));
    }

    public function downloadDocument(Request $request, DealDocument $document): StreamedResponse
    {
        $deal = $document->deal;
        $this->authorizeParty($request, $deal);

        $disk = Storage::disk('local');
        abort_unless($disk->exists($document->path), 404);
        DealDocumentAccessLog::query()->create([
            'deal_document_id' => $document->id,
            'user_id' => $request->user()->id,
            'action' => 'downloaded',
        ]);

        return $disk->download($document->path, $document->original_name, [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    private function authorizeParty(Request $request, Deal $deal): void
    {
        abort_unless(in_array($request->user()->id, [$deal->buyer_id, $deal->seller_id], true), 404);
    }

    private function notifyOtherParty(Deal $deal, int $actorId, string $activity, string $title, string $body, array $parameters = []): void
    {
        $recipient = $deal->buyer_id === $actorId ? $deal->seller : $deal->buyer;
        if (! $recipient->trashed()) {
            $recipient->notify(new MarketplaceActivityNotification($activity, $title, $body, route('deals.workspace', $deal), ['listing' => $deal->listing->title, ...$parameters]));
        }
    }
}
