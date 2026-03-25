<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('note_reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('note_id')->constrained()->cascadeOnDelete();
            $table->text('overall_review');
            $table->text('corrected_text')->nullable();
            $table->string('cost_model');
            $table->unsignedInteger('cost_input_tokens');
            $table->unsignedInteger('cost_output_tokens');
            $table->decimal('cost_usd', 12, 8);
            $table->decimal('cost_jpy', 12, 6);
            $table->timestamps();

            $table->unique('note_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('note_reviews');
    }
};
