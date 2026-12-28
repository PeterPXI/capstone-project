<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DealEvent extends Model
{
    protected $fillable = ['actor_id', 'status', 'summary', 'occurred_at'];

    protected function casts(): array
    {
        return ['occurred_at' => 'datetime'];
    }

    public function localizedSummary(): string
    {
        if ($this->status === 'task_created' && str_starts_with($this->summary, 'A shared task was added: ')) {
            return __('A shared task was added: :title', ['title' => substr($this->summary, strlen('A shared task was added: '))]);
        }
        if ($this->status === 'document_uploaded' && str_starts_with($this->summary, 'A shared document was uploaded: ')) {
            return __('A shared document was uploaded: :name', ['name' => substr($this->summary, strlen('A shared document was uploaded: '))]);
        }
        if (str_starts_with($this->status, 'task_') && preg_match('/^The task "(.*)" was marked (open|in_progress|completed)\.$/s', $this->summary, $matches)) {
            return __('The task ":title" was marked :status.', ['title' => $matches[1], 'status' => __($matches[2])]);
        }

        return __($this->summary);
    }

    public function deal(): BelongsTo
    {
        return $this->belongsTo(Deal::class);
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id')->withTrashed();
    }
}
