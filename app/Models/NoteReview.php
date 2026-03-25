<?php

namespace App\Models;

use Database\Factories\NoteReviewFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['note_id', 'overall_review', 'corrected_text', 'cost_model', 'cost_input_tokens', 'cost_output_tokens', 'cost_usd', 'cost_jpy'])]
class NoteReview extends Model
{
    /** @use HasFactory<NoteReviewFactory> */
    use HasFactory;

    public function note(): BelongsTo
    {
        return $this->belongsTo(Note::class);
    }

    public function issues(): HasMany
    {
        return $this->hasMany(NoteReviewIssue::class)->orderBy('line');
    }
}
