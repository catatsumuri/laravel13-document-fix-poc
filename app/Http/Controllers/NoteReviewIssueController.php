<?php

namespace App\Http\Controllers;

use App\Models\Note;
use App\Models\NoteReviewIssue;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NoteReviewIssueController extends Controller
{
    public function update(Request $request, Note $note, NoteReviewIssue $issue): JsonResponse
    {
        abort_unless($note->user_id === $request->user()->id, 403);
        abort_unless($issue->noteReview->note_id === $note->id, 404);

        $validated = $request->validate([
            'is_resolved' => ['required', 'boolean'],
        ]);

        $issue->update($validated);

        return response()->json(['is_resolved' => $issue->is_resolved]);
    }
}
