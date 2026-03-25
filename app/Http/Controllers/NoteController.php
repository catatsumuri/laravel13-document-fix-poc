<?php

namespace App\Http\Controllers;

use App\Ai\Agents\NoteReviewer;
use App\Models\Note;
use App\Models\NoteReviewIssue;
use App\Services\AiCostCalculator;
use Illuminate\Http\JsonResponse;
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

        $savedReview = $note->review()->with('issues')->first();

        return Inertia::render('notes/edit', [
            'note' => [
                'id' => $note->id,
                'title' => $note->title,
                'content' => $note->content,
                'updated_at' => $note->updated_at?->toISOString(),
            ],
            'review' => $savedReview ? [
                'overall_review' => $savedReview->overall_review,
                'corrected_text' => $savedReview->corrected_text,
                'issues' => $savedReview->issues->map(fn (NoteReviewIssue $issue) => [
                    'id' => $issue->id,
                    'line' => $issue->line,
                    'type' => $issue->type,
                    'original' => $issue->original,
                    'suggestion' => $issue->suggestion,
                    'explanation' => $issue->explanation,
                    'is_resolved' => $issue->is_resolved,
                ])->all(),
                'cost' => [
                    'model' => $savedReview->cost_model,
                    'input_tokens' => $savedReview->cost_input_tokens,
                    'output_tokens' => $savedReview->cost_output_tokens,
                    'usd' => $savedReview->cost_usd,
                    'jpy' => $savedReview->cost_jpy,
                ],
            ] : null,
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

    public function review(Request $request, Note $note): JsonResponse
    {
        abort_unless($note->user_id === $request->user()->id, 403);

        $validated = $request->validate([
            'content' => ['required', 'string', 'max:100000'],
        ]);

        $response = (new NoteReviewer)->prompt(
            "以下のテキストの誤字・脱字・文法的誤りをレビューしてください。\n\n{$validated['content']}"
        );

        $calculator = new AiCostCalculator(usdToJpy: (float) config('ai.usd_to_jpy', 160));
        $cost = $calculator->calculate($response->usage, $response->meta->model ?? 'unknown');

        $lines = explode("\n", $validated['content']);
        $issues = array_map(function (array $issue) use ($lines): array {
            foreach ($lines as $index => $line) {
                if (str_contains($line, $issue['original'])) {
                    $issue['line'] = $index + 1;
                    break;
                }
            }

            return $issue;
        }, $response['issues']);

        // 既存レビューを削除（cascade で issues も削除）してから新規作成
        $note->review()->delete();

        $noteReview = $note->review()->create([
            'overall_review' => $response['overall_review'],
            'corrected_text' => $response['corrected_text'],
            'cost_model' => $cost['model'],
            'cost_input_tokens' => $cost['input_tokens'],
            'cost_output_tokens' => $cost['output_tokens'],
            'cost_usd' => $cost['usd'],
            'cost_jpy' => $cost['jpy'],
        ]);

        $createdIssues = collect($issues)->map(
            fn (array $issue) => $noteReview->issues()->create([
                'line' => $issue['line'],
                'type' => $issue['type'],
                'original' => $issue['original'],
                'suggestion' => $issue['suggestion'],
                'explanation' => $issue['explanation'],
            ])
        );

        return response()->json([
            'overall_review' => $response['overall_review'],
            'corrected_text' => $response['corrected_text'],
            'issues' => $createdIssues->map(fn (NoteReviewIssue $issue) => [
                'id' => $issue->id,
                'line' => $issue->line,
                'type' => $issue->type,
                'original' => $issue->original,
                'suggestion' => $issue->suggestion,
                'explanation' => $issue->explanation,
                'is_resolved' => false,
            ])->all(),
            'cost' => $cost,
        ]);
    }
}
