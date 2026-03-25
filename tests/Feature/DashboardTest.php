<?php

namespace Tests\Feature;

use App\Models\Note;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $response = $this->get(route('dashboard'));
        $response->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->has('notes', 0)
            );
    }

    public function test_dashboard_lists_the_authenticated_users_note_titles()
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $this->actingAs($user);

        Note::query()->create([
            'user_id' => $user->id,
            'title' => 'Sprint Memo',
            'content' => '# todo',
        ]);

        Note::query()->create([
            'user_id' => $otherUser->id,
            'title' => 'Private',
            'content' => 'hidden',
        ]);

        $response = $this->get(route('dashboard'));

        $response->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->has('notes', 1)
                ->where('notes.0.title', 'Sprint Memo')
            );
    }

    public function test_authenticated_users_can_create_a_markdown_note()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $response = $this->post(route('notes.store'), [
            'title' => 'Architecture Draft',
            'content' => "# Outline\n\n- api\n- ui",
        ]);

        $note = Note::query()->firstOrFail();

        $response->assertRedirect(route('notes.show', $note));

        $this->assertDatabaseHas('notes', [
            'user_id' => $user->id,
            'title' => 'Architecture Draft',
            'content' => "# Outline\n\n- api\n- ui",
        ]);
    }
}
