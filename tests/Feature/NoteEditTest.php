<?php

namespace Tests\Feature;

use App\Models\Note;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NoteEditTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_users_can_open_their_note_edit_page()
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

    public function test_users_cannot_open_someone_elses_note_edit_page()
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
}
