<?php

use App\Http\Controllers\NoteController;
use App\Http\Controllers\NoteReviewIssueController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [NoteController::class, 'index'])->name('dashboard');
    Route::get('notes/create', [NoteController::class, 'create'])->name('notes.create');
    Route::post('notes', [NoteController::class, 'store'])->name('notes.store');
    Route::get('notes/{note}', [NoteController::class, 'show'])->name('notes.show');
    Route::get('notes/{note}/edit', [NoteController::class, 'edit'])->name('notes.edit');
    Route::put('notes/{note}', [NoteController::class, 'update'])->name('notes.update');
    Route::post('notes/{note}/review', [NoteController::class, 'review'])->name('notes.review');
    Route::patch('notes/{note}/review-issues/{issue}', [NoteReviewIssueController::class, 'update'])->name('notes.review-issues.update');
});

require __DIR__.'/settings.php';
