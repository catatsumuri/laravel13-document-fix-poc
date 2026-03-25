<?php

namespace Database\Factories;

use App\Models\Note;
use App\Models\NoteReview;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<NoteReview>
 */
class NoteReviewFactory extends Factory
{
    public function definition(): array
    {
        return [
            'note_id' => Note::factory(),
            'overall_review' => fake()->paragraph(),
            'cost_model' => 'gpt-5.4-nano',
            'cost_input_tokens' => fake()->numberBetween(100, 2000),
            'cost_output_tokens' => fake()->numberBetween(50, 500),
            'cost_usd' => fake()->randomFloat(8, 0.000001, 0.01),
            'cost_jpy' => fake()->randomFloat(6, 0.0001, 1.5),
        ];
    }
}
