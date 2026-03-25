<?php

namespace App\Models;

use Database\Factories\NoteReviewIssueFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['note_review_id', 'line', 'type', 'original', 'suggestion', 'explanation', 'is_resolved'])]
class NoteReviewIssue extends Model
{
    /** @use HasFactory<NoteReviewIssueFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'is_resolved' => 'boolean',
        ];
    }

    public function noteReview(): BelongsTo
    {
        return $this->belongsTo(NoteReview::class);
    }
}
