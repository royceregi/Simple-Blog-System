<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\LikeController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\TagController;

Route::middleware('auth')->group(function () {
  Route::apiResource('categories', CategoryController::class);
  Route::apiResource('tags', TagController::class);
  Route::apiResource('posts', PostController::class);
  Route::apiResource('comments', CommentController::class);
  Route::apiResource('likes', LikeController::class);
});
