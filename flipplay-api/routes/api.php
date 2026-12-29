<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// =========================================================================
// PUBLIC ROUTES (Tanpa Autentikasi)
// =========================================================================
Route::prefix('auth')->group(function (): void {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

Route::get('/media', [MediaController::class, 'index'])->name('media.index');
Route::get('/media/{media}', [MediaController::class, 'show'])->name('media.show');

// =========================================================================
// PROTECTED ROUTES (Wajib JWT Token: auth:api)
// =========================================================================
Route::middleware('auth:api')->group(function (): void {
    // Auth Profile & Logout
    Route::prefix('auth')->group(function (): void {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });

    // User Media Collection
    Route::get('/users/{user}/collection', [UserController::class, 'collection']);
    Route::post('/users/{user}/collection', [UserController::class, 'addToCollection']);
    Route::delete('/users/{user}/collection/{media}', [UserController::class, 'removeFromCollection']);

    // Creator Studio (Khusus Role: creator)
    Route::middleware('role:creator')->prefix('creator-studio')->group(function (): void {
        Route::apiResource('media', MediaController::class)
            ->parameters(['media' => 'media'])
            ->names('creator-studio.media');
    });
});
