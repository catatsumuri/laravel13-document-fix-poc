<?php

namespace Tests\Feature;

use App\Models\Note;
use App\Models\NoteReview;
use App\Models\NoteReviewIssue;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NoteEditTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_users_can_open_their_note_edit_page(): void
    {
        $user = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $user->id,
            'title' => 'Review Candidate',
            'content' => 'Draft content',
        ]);

        $response = $this->actingAs($user)->get(route('notes.edit', $note));

        $response->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('notes/edit')
                ->where('note.id', $note->id)
                ->where('note.title', 'Review Candidate')
                ->where('note.content', 'Draft content')
            );
    }

    public function test_users_cannot_open_someone_elses_note_edit_page(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $otherUser->id,
            'title' => 'Private Note',
            'content' => 'Hidden',
        ]);

        $response = $this->actingAs($user)->get(route('notes.edit', $note));

        $response->assertForbidden();
    }

    public function test_edit_page_review_prop_is_null_when_no_review_exists(): void
    {
        $user = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $user->id,
            'title' => 'No Review Yet',
            'content' => 'Some content',
        ]);

        $response = $this->actingAs($user)->get(route('notes.edit', $note));

        $response->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('notes/edit')
                ->where('review', null)
            );
    }

    public function test_edit_page_includes_saved_review(): void
    {
        $user = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $user->id,
            'title' => 'Reviewed Note',
            'content' => 'Some content',
        ]);

        $review = NoteReview::factory()->create(['note_id' => $note->id]);
        $issue = NoteReviewIssue::factory()->create([
            'note_review_id' => $review->id,
            'is_resolved' => false,
        ]);

        $response = $this->actingAs($user)->get(route('notes.edit', $note));

        $response->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('notes/edit')
                ->has('review')
                ->where('review.overall_review', $review->overall_review)
                ->has('review.issues', 1)
                ->where('review.issues.0.id', $issue->id)
                ->where('review.issues.0.is_resolved', false)
                ->has('review.cost')
                ->where('review.cost.model', $review->cost_model)
            );
    }
}
