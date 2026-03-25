<?php

namespace App\Http\Controllers;

use App\Models\Note;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class NoteController extends Controller
{
    public function index(Request $request): Response
    {
        $notes = $request->user()
            ->notes()
            ->latest()
            ->get(['id', 'title', 'content', 'updated_at'])
            ->map(fn (Note $note) => [
                'id' => $note->id,
                'title' => $note->title,
                'content' => $note->content,
                'updated_at' => $note->updated_at?->toISOString(),
            ]);

        return Inertia::render('dashboard', [
            'notes' => $notes,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('notes/create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['nullable', 'string'],
        ]);

        $note = $request->user()->notes()->create($validated);

        return to_route('notes.show', $note);
    }

    public function show(Request $request, Note $note): Response
    {
        abort_unless($note->user_id === $request->user()->id, 403);

        return Inertia::render('notes/show', [
            'note' => [
                'id' => $note->id,
                'title' => $note->title,
                'content' => $note->content,
                'content_html' => Str::markdown($note->content ?? '', [
                    'html_input' => 'strip',
                    'allow_unsafe_links' => false,
                ]),
                'updated_at' => $note->updated_at?->toISOString(),
            ],
        ]);
    }

    public function edit(Request $request, Note $note): Response
    {
        abort_unless($note->user_id === $request->user()->id, 403);

        return Inertia::render('notes/edit', [
            'note' => [
                'id' => $note->id,
                'title' => $note->title,
                'content' => $note->content,
                'updated_at' => $note->updated_at?->toISOString(),
            ],
        ]);
    }

    public function update(Request $request, Note $note): RedirectResponse
    {
        abort_unless($note->user_id === $request->user()->id, 403);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['nullable', 'string'],
        ]);

        $note->update($validated);

        return to_route('notes.edit', $note);
    }
}
