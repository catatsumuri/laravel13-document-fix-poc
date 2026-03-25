<?php

namespace Database\Factories;

use App\Models\NoteReview;
use App\Models\NoteReviewIssue;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<NoteReviewIssue>
 */
class NoteReviewIssueFactory extends Factory
{
    public function definition(): array
    {
        return [
            'note_review_id' => NoteReview::factory(),
            'line' => fake()->numberBetween(1, 50),
            'type' => fake()->randomElement(['typo', 'grammar']),
            'original' => fake()->words(3, true),
            'suggestion' => fake()->words(3, true),
            'explanation' => fake()->sentence(),
            'is_resolved' => false,
        ];
    }

    public function resolved(): static
    {
        return $this->state(['is_resolved' => true]);
    }
}
