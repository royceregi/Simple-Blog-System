<?php

use App\Http\Controllers\AdminModerationController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BookmarkController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\FollowController;
use App\Http\Controllers\LikeController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SystemController;
use App\Http\Controllers\TagController;
use App\Http\Controllers\UploadController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::post('auth/register', [AuthController::class, 'register']);
Route::post('auth/login', [AuthController::class, 'login']);
Route::post('auth/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('auth/reset-password', [AuthController::class, 'resetPassword']);

Route::middleware('optional.sanctum')->group(function () {
    Route::get('posts', [PostController::class, 'index']);
    Route::get('posts/{post}/comments', [PostController::class, 'comments']);
    Route::get('posts/{post}/likes', [PostController::class, 'likes']);
    Route::get('posts/{post}', [PostController::class, 'show']);
    Route::get('categories', [CategoryController::class, 'index']);
    Route::get('categories/{category}', [CategoryController::class, 'show']);
    Route::get('tags', [TagController::class, 'index']);
    Route::get('tags/{tag}', [TagController::class, 'show']);
    Route::get('users/{user}', [UserController::class, 'show']);
    Route::get('settings', [SystemController::class, 'settings']);
    Route::post('contact', [SystemController::class, 'contact']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::post('auth/logout', [AuthController::class, 'logout']);

    Route::middleware('not.restricted')->group(function () {
        Route::get('me/posts', [PostController::class, 'mine']);
        Route::get('me/comments', [CommentController::class, 'mine']);
        Route::get('me/bookmarks', [BookmarkController::class, 'index']);
        Route::get('me/follows', [FollowController::class, 'index']);
        Route::post('uploads', [UploadController::class, 'store']);
        Route::post('bookmarks', [BookmarkController::class, 'store']);
        Route::delete('bookmarks/{post}', [BookmarkController::class, 'destroy']);
        Route::post('users/{user}/follow', [FollowController::class, 'store']);
        Route::delete('users/{user}/follow', [FollowController::class, 'destroy']);
        Route::post('reports', [ReportController::class, 'store']);

        Route::middleware('admin')->group(function () {
            Route::apiResource('categories', CategoryController::class)->except(['index', 'show']);
            Route::apiResource('tags', TagController::class)->except(['index', 'show']);

            Route::prefix('admin')->group(function () {
                Route::get('posts', [AdminModerationController::class, 'posts']);
                Route::get('comments', [AdminModerationController::class, 'comments']);
                Route::delete('comments/{comment}', [AdminModerationController::class, 'destroyComment']);
                Route::get('users', [AdminModerationController::class, 'users']);
                Route::patch('users/{user}/restrict', [AdminModerationController::class, 'restrict']);
                Route::get('reports', [ReportController::class, 'index']);
                Route::patch('reports/{report}', [ReportController::class, 'update']);
                Route::patch('settings', [SystemController::class, 'updateSettings']);
            });
        });

        Route::apiResource('posts', PostController::class)->except(['index', 'show']);
        Route::apiResource('comments', CommentController::class);
        Route::apiResource('likes', LikeController::class);
        Route::patch('users/{user}', [UserController::class, 'update']);
        Route::delete('users/{user}', [UserController::class, 'destroy']);
    });
});
