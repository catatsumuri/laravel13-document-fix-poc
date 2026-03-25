<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('note_review_issues', function (Blueprint $table) {
            $table->id();
            $table->foreignId('note_review_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('line');
            $table->string('type', 20);
            $table->text('original');
            $table->text('suggestion');
            $table->text('explanation');
            $table->boolean('is_resolved')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('note_review_issues');
    }
};
