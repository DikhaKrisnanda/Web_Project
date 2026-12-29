<?php

use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/media', function () {
    $media = MediaResource::collection(Media::all())->resolve();

    return view('media.index', compact('media'));
})->name('web.media.index');
