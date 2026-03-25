<?php

namespace Tests\Feature;

use App\Ai\Agents\NoteReviewer;
use App\Models\Note;
use App\Models\NoteReview;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NoteReviewTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_review_their_own_note(): void
    {
        NoteReviewer::fake([
            [
                'overall_review' => 'The text is mostly clear but contains a typo.',
                'corrected_text' => 'This is the content.',
                'issues' => [
                    [
                        'line' => 1,
                        'type' => 'typo',
                        'original' => 'teh',
                        'suggestion' => 'the',
                        'explanation' => 'Misspelling of "the".',
                    ],
                ],
            ],
        ]);

        $user = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $user->id,
            'title' => 'Draft',
            'content' => 'This is teh content.',
        ]);

        $response = $this->actingAs($user)->postJson(route('notes.review', $note), [
            'content' => 'This is teh content.',
        ]);

        $response->assertOk()
            ->assertJsonStructure([
                'overall_review',
                'corrected_text',
                'issues' => [['line', 'type', 'original', 'suggestion', 'explanation']],
                'cost' => ['input_tokens', 'output_tokens', 'usd', 'jpy', 'model'],
            ])
            ->assertJsonCount(1, 'issues')
            ->assertJsonPath('issues.0.type', 'typo')
            ->assertJsonPath('overall_review', 'The text is mostly clear but contains a typo.');

        NoteReviewer::assertPrompted(fn ($prompt) => $prompt->contains('This is teh content.'));
    }

    public function test_review_returns_empty_issues_when_no_errors_found(): void
    {
        NoteReviewer::fake([['overall_review' => 'The text looks correct.', 'corrected_text' => 'This is correct.', 'issues' => []]]);

        $user = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $user->id,
            'title' => 'Perfect note',
            'content' => 'This is correct.',
        ]);

        $response = $this->actingAs($user)->postJson(route('notes.review', $note), [
            'content' => 'This is correct.',
        ]);

        $response->assertOk()
            ->assertJsonCount(0, 'issues')
            ->assertJsonPath('overall_review', 'The text looks correct.')
            ->assertJsonStructure(['overall_review', 'cost' => ['input_tokens', 'output_tokens', 'usd', 'jpy', 'model']]);
    }

    public function test_user_cannot_review_someone_elses_note(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $otherUser->id,
            'title' => 'Private',
            'content' => 'Secret content',
        ]);

        $response = $this->actingAs($user)->postJson(route('notes.review', $note), [
            'content' => 'Secret content',
        ]);

        $response->assertForbidden();
    }

    public function test_review_requires_content(): void
    {
        $user = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $user->id,
            'title' => 'Draft',
            'content' => null,
        ]);

        $response = $this->actingAs($user)->postJson(route('notes.review', $note), [
            'content' => '',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['content']);
    }

    public function test_guest_cannot_access_review_endpoint(): void
    {
        $note = Note::query()->create([
            'user_id' => User::factory()->create()->id,
            'title' => 'Draft',
            'content' => 'Some text',
        ]);

        $response = $this->postJson(route('notes.review', $note), [
            'content' => 'Some text',
        ]);

        $response->assertUnauthorized();
    }

    public function test_review_persists_to_database(): void
    {
        NoteReviewer::fake([
            [
                'overall_review' => 'Looks good overall.',
                'corrected_text' => 'This is the content.',
                'issues' => [
                    [
                        'line' => 1,
                        'type' => 'typo',
                        'original' => 'teh',
                        'suggestion' => 'the',
                        'explanation' => 'Misspelling.',
                    ],
                ],
            ],
        ]);

        $user = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $user->id,
            'title' => 'Draft',
            'content' => 'This is teh content.',
        ]);

        $this->actingAs($user)->postJson(route('notes.review', $note), [
            'content' => 'This is teh content.',
        ])->assertOk();

        $this->assertDatabaseHas('note_reviews', [
            'note_id' => $note->id,
            'overall_review' => 'Looks good overall.',
            'corrected_text' => 'This is the content.',
        ]);

        $review = NoteReview::where('note_id', $note->id)->first();
        $this->assertNotNull($review);
        $this->assertDatabaseHas('note_review_issues', [
            'note_review_id' => $review->id,
            'type' => 'typo',
            'original' => 'teh',
            'is_resolved' => false,
        ]);
    }

    public function test_review_replaces_existing_review(): void
    {
        NoteReviewer::fake([
            ['overall_review' => 'New review.', 'corrected_text' => 'Content.', 'issues' => []],
        ]);

        $user = User::factory()->create();
        $note = Note::query()->create([
            'user_id' => $user->id,
            'title' => 'Draft',
            'content' => 'Content.',
        ]);

        $oldReview = NoteReview::factory()->create(['note_id' => $note->id]);
        $oldReviewId = $oldReview->id;

        $this->actingAs($user)->postJson(route('notes.review', $note), [
            'content' => 'Content.',
        ])->assertOk();

        $this->assertDatabaseMissing('note_reviews', ['id' => $oldReviewId]);
        $this->assertDatabaseHas('note_reviews', [
            'note_id' => $note->id,
            'overall_review' => 'New review.',
        ]);
    }
}
