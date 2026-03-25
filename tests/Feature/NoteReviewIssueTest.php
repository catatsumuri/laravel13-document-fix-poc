<?php

namespace Tests\Feature;

use App\Models\Note;
use App\Models\NoteReview;
use App\Models\NoteReviewIssue;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NoteReviewIssueTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_mark_issue_resolved(): void
    {
        $user = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $user->id,
            'title' => 'Draft',
            'content' => 'Some text.',
        ]);
        $review = NoteReview::factory()->create(['note_id' => $note->id]);
        $issue = NoteReviewIssue::factory()->create([
            'note_review_id' => $review->id,
            'is_resolved' => false,
        ]);

        $response = $this->actingAs($user)->patchJson(
            route('notes.review-issues.update', [$note, $issue]),
            ['is_resolved' => true],
        );

        $response->assertOk()
            ->assertJsonPath('is_resolved', true);

        $this->assertDatabaseHas('note_review_issues', [
            'id' => $issue->id,
            'is_resolved' => true,
        ]);
    }

    public function test_authenticated_user_can_mark_issue_unresolved(): void
    {
        $user = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $user->id,
            'title' => 'Draft',
            'content' => 'Some text.',
        ]);
        $review = NoteReview::factory()->create(['note_id' => $note->id]);
        $issue = NoteReviewIssue::factory()->resolved()->create([
            'note_review_id' => $review->id,
        ]);

        $response = $this->actingAs($user)->patchJson(
            route('notes.review-issues.update', [$note, $issue]),
            ['is_resolved' => false],
        );

        $response->assertOk()
            ->assertJsonPath('is_resolved', false);

        $this->assertDatabaseHas('note_review_issues', [
            'id' => $issue->id,
            'is_resolved' => false,
        ]);
    }

    public function test_user_cannot_toggle_another_users_issue(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $otherUser->id,
            'title' => 'Private',
            'content' => 'Secret',
        ]);
        $review = NoteReview::factory()->create(['note_id' => $note->id]);
        $issue = NoteReviewIssue::factory()->create(['note_review_id' => $review->id]);

        $response = $this->actingAs($user)->patchJson(
            route('notes.review-issues.update', [$note, $issue]),
            ['is_resolved' => true],
        );

        $response->assertForbidden();
    }

    public function test_is_resolved_field_is_required(): void
    {
        $user = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $user->id,
            'title' => 'Draft',
            'content' => 'Text',
        ]);
        $review = NoteReview::factory()->create(['note_id' => $note->id]);
        $issue = NoteReviewIssue::factory()->create(['note_review_id' => $review->id]);

        $response = $this->actingAs($user)->patchJson(
            route('notes.review-issues.update', [$note, $issue]),
            [],
        );

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['is_resolved']);
    }
}
