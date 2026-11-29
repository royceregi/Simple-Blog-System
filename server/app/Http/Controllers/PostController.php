<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\PostEditHistory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Posts', description: 'Post management endpoints')]

class PostController extends Controller
{
    private const POST_RELATIONS = ['user', 'category', 'tags', 'comments', 'likes'];

    private const DETAIL_RELATIONS = [
        'user',
        'category',
        'tags',
        'comments',
        'likes',
        'editHistories.user',
    ];

    #[OA\Get(
        path: '/api/posts',
        summary: 'List posts',
        tags: ['Posts'],
        parameters: [
            new OA\Parameter(name: 'scope', in: 'query', required: false, schema: new OA\Schema(type: 'string', enum: ['public'])),
            new OA\Parameter(name: 'mine', in: 'query', required: false, schema: new OA\Schema(type: 'boolean'), description: 'When true, return only the authenticated user\'s posts (all statuses)'),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Published posts for public scope or anonymous callers; own posts for creators; all posts for admins without mine=1'),
        ]
    )]
    public function index(Request $request)
    {
        $query = $this->postQuery();

        if ($this->usesPublicScope($request)) {
            $query->published();
        } else {
            Gate::authorize('viewAny', Post::class);

            if ($request->boolean('mine') || ! $request->user()->isAdmin()) {
                $query->ownedBy($request->user()->id);
            } else {
                $userId = $request->user()->id;
                $query->where(function (Builder $sub) use ($userId): void {
                    $sub->where('status', Post::STATUS_PUBLISHED)
                        ->orWhere('user_id', $userId);
                });
            }
        }

        $this->applyIndexFilters($request, $query);
        $this->applyIndexSort($request, $query);

        if ($request->filled('per_page')) {
            $perPage = max(1, min(50, $request->integer('per_page', 12)));

            return $query->paginate($perPage);
        }

        return $query->get();
    }

    #[OA\Get(
        path: '/api/me/posts',
        summary: 'List the authenticated creator\'s posts',
        tags: ['Posts'],
        security: [['bearerAuth' => []]],
        responses: [
            new OA\Response(response: 200, description: 'Draft and published posts owned by the current user'),
            new OA\Response(response: 401, description: 'Unauthenticated'),
        ]
    )]
    public function mine(Request $request)
    {
        Gate::authorize('viewAny', Post::class);

        return $this->postQuery()
            ->ownedBy($request->user()->id)
            ->latest()
            ->get();
    }

    #[OA\Post(path: '/api/posts', summary: 'Create a post', tags: ['Posts'], security: [['bearerAuth' => []]], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['title', 'content', 'category_id'], properties: [new OA\Property(property: 'title', type: 'string', example: 'My first post'), new OA\Property(property: 'content', type: 'string', example: 'Post body text'), new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published'], example: 'draft'), new OA\Property(property: 'category_id', type: 'integer', example: 1), new OA\Property(property: 'featured_image_url', type: 'string', nullable: true, example: 'https://picsum.photos/seed/post1/1200/630'), new OA\Property(property: 'read_time_minutes', type: 'integer', example: 4), new OA\Property(property: 'tag_ids', type: 'array', items: new OA\Items(type: 'integer'), example: [1, 2])])), responses: [new OA\Response(response: 201, description: 'Post created'), new OA\Response(response: 422, description: 'Validation error')])]
    public function store(Request $request)
    {
        Gate::authorize('create', Post::class);

        [$validated, $tagIds] = $this->validatedPostPayload($request, isUpdate: false);
        $validated['status'] = $validated['status'] ?? Post::STATUS_DRAFT;

        $post = new Post($validated);
        $post->user_id = $request->user()->id;
        $post->save();
        $post->tags()->sync($tagIds ?? []);

        $historySummary = $post->status === Post::STATUS_PUBLISHED
            ? 'Created and published the article'
            : 'Created the article as a draft';
        $this->recordEditHistory($post, $request->user()->id, $historySummary);

        return response()->json($post->load(self::DETAIL_RELATIONS), 201);
    }

    #[OA\Get(path: '/api/posts/{post}', summary: 'Get a post', tags: ['Posts'], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Post record'), new OA\Response(response: 403, description: 'Authenticated non-owner blocked from draft'), new OA\Response(response: 404, description: 'Draft post hidden from anonymous callers')])]
    public function show(Request $request, string $post)
    {
        $record = $this->resolvePost($post);
        $this->ensurePostIsVisible($request, $record);

        if ($record->status === Post::STATUS_PUBLISHED) {
            $record->increment('views_count');
        }

        return $record->load(self::DETAIL_RELATIONS);
    }

    #[OA\Get(path: '/api/posts/{post}/comments', summary: 'List comments for a post', tags: ['Posts'], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Comments for a visible post'), new OA\Response(response: 403, description: 'Authenticated non-owner blocked from draft'), new OA\Response(response: 404, description: 'Post is not publicly visible')])]
    public function comments(Request $request, string $post)
    {
        $record = $this->resolvePost($post);
        $this->ensurePostIsVisible($request, $record);

        return $record->comments()->with('user')->get();
    }

    #[OA\Get(path: '/api/posts/{post}/likes', summary: 'List likes for a post', tags: ['Posts'], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Likes for a visible post'), new OA\Response(response: 403, description: 'Authenticated non-owner blocked from draft'), new OA\Response(response: 404, description: 'Post is not publicly visible')])]
    public function likes(Request $request, string $post)
    {
        $record = $this->resolvePost($post);
        $this->ensurePostIsVisible($request, $record);

        return $record->likes()->with('user')->get();
    }

    #[OA\Put(path: '/api/posts/{post}', summary: 'Update a post', tags: ['Posts'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(properties: [new OA\Property(property: 'title', type: 'string', example: 'Updated title'), new OA\Property(property: 'content', type: 'string', example: 'Updated body'), new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published'], example: 'published'), new OA\Property(property: 'category_id', type: 'integer', example: 2), new OA\Property(property: 'featured_image_url', type: 'string', nullable: true), new OA\Property(property: 'read_time_minutes', type: 'integer'), new OA\Property(property: 'tag_ids', type: 'array', items: new OA\Items(type: 'integer'), example: [1, 2])])), responses: [new OA\Response(response: 200, description: 'Post updated'), new OA\Response(response: 422, description: 'Validation error')])]
    #[OA\Patch(path: '/api/posts/{post}', summary: 'Update a post', tags: ['Posts'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(properties: [new OA\Property(property: 'title', type: 'string', example: 'Updated title'), new OA\Property(property: 'content', type: 'string', example: 'Updated body'), new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published'], example: 'published'), new OA\Property(property: 'category_id', type: 'integer', example: 2), new OA\Property(property: 'featured_image_url', type: 'string', nullable: true), new OA\Property(property: 'read_time_minutes', type: 'integer'), new OA\Property(property: 'tag_ids', type: 'array', items: new OA\Items(type: 'integer'), example: [1, 2])])), responses: [new OA\Response(response: 200, description: 'Post updated'), new OA\Response(response: 422, description: 'Validation error')])]
    public function update(Request $request, Post $post)
    {
        Gate::authorize('update', $post);

        $isOwner = $request->user()->id === $post->user_id;
        if (! $isOwner && $post->status !== Post::STATUS_PUBLISHED) {
            abort(403, 'Administrators cannot publish or modify another user\'s unpublished post.');
        }

        [$validated, $tagIds] = $this->validatedPostPayload($request, isUpdate: true);

        if (! $isOwner && array_key_exists('status', $validated) && $validated['status'] === Post::STATUS_PUBLISHED) {
            abort(403, 'Administrators cannot publish another user\'s post.');
        }

        $previousTagIds = $post->tags()->pluck('tags.id')->map(fn ($id) => (int) $id)->sort()->values()->all();
        $summary = $this->buildUpdateSummary($post, $validated, $tagIds, $previousTagIds);

        $post->update($validated);

        if ($tagIds !== null) {
            $post->tags()->sync($tagIds);
        }

        if ($summary !== null) {
            $this->recordEditHistory($post, $request->user()->id, $summary);
        }

        return $post->load(self::DETAIL_RELATIONS);
    }

    #[OA\Delete(path: '/api/posts/{post}', summary: 'Delete a post', tags: ['Posts'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 204, description: 'Post deleted')])]
    public function destroy(Post $post)
    {
        Gate::authorize('delete', $post);

        $post->delete();

        return response()->noContent();
    }

    /**
     * @return array{0: array<string, mixed>, 1: list<int>|null}
     */
    private function validatedPostPayload(Request $request, bool $isUpdate): array
    {
        $validated = $request->validate([
            'title' => $isUpdate ? 'sometimes|string|max:255' : 'required|string|max:255',
            'excerpt' => 'sometimes|nullable|string|max:500',
            'content' => $isUpdate ? 'sometimes|string' : 'required|string',
            'status' => 'sometimes|in:draft,published,archived',
            'scheduled_at' => 'sometimes|nullable|date',
            'comments_enabled' => 'sometimes|boolean',
            'category_id' => $isUpdate ? 'sometimes|exists:categories,id' : 'required|exists:categories,id',
            'featured_image_url' => 'sometimes|nullable|url|max:2048',
            'read_time_minutes' => 'sometimes|integer|min:1',
            'tag_ids' => 'sometimes|array',
            'tag_ids.*' => 'integer|distinct|exists:tags,id',
        ]);

        $tagIds = array_key_exists('tag_ids', $validated)
            ? array_values($validated['tag_ids'])
            : null;
        unset($validated['tag_ids']);

        return [$validated, $tagIds];
    }

    private function postQuery(): Builder
    {
        return Post::with(self::POST_RELATIONS);
    }

    private function applyIndexFilters(Request $request, Builder $query): void
    {
        if ($request->filled('q')) {
            $term = '%'.mb_strtolower(trim((string) $request->query('q'))).'%';
            $query->where(function (Builder $sub) use ($term): void {
                $sub->whereRaw('LOWER(title) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(content) LIKE ?', [$term]);
            });
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        } elseif ($request->filled('category')) {
            $categoryName = trim((string) $request->query('category'));
            $query->whereHas('category', fn (Builder $q) => $q->where('name', $categoryName));
        }

        if ($request->filled('tag')) {
            $tagName = trim((string) $request->query('tag'));
            $query->whereHas('tags', fn (Builder $q) => $q->where('name', $tagName));
        }
    }

    private function applyIndexSort(Request $request, Builder $query): void
    {
        $sort = (string) $request->query('sort', 'newest');

        match ($sort) {
            'oldest' => $query->oldest(),
            'title' => $query->orderBy('title'),
            'trending' => $query->orderByDesc('views_count')->latest(),
            'curated' => $query->withCount(['likes', 'comments'])
                ->orderByRaw('(likes_count + comments_count) DESC')
                ->latest(),
            default => $query->latest(),
        };
    }

    private function resolvePost(string $identifier): Post
    {
        if (ctype_digit($identifier)) {
            return Post::query()->findOrFail((int) $identifier);
        }

        return Post::query()->where('slug', $identifier)->firstOrFail();
    }

    private function usesPublicScope(Request $request): bool
    {
        if (! $request->user()) {
            return true;
        }

        return $request->query('scope') === 'public';
    }

    private function ensurePostIsVisible(Request $request, Post $post): void
    {
        if ($post->status === Post::STATUS_PUBLISHED) {
            return;
        }

        $user = $request->user();

        if (! $user) {
            abort(404);
        }

        if (! $user->can('view', $post)) {
            abort(403);
        }
    }

    private function recordEditHistory(Post $post, int $userId, string $summary): void
    {
        PostEditHistory::create([
            'post_id' => $post->id,
            'user_id' => $userId,
            'summary' => $summary,
        ]);
    }

    /**
     * @param  array<string, mixed>  $validated
     * @param  list<int>|null  $tagIds
     * @param  list<int>  $previousTagIds
     */
    private function buildUpdateSummary(Post $post, array $validated, ?array $tagIds, array $previousTagIds): ?string
    {
        $parts = [];

        if (array_key_exists('status', $validated) && $validated['status'] !== $post->status) {
            $parts[] = $validated['status'] === Post::STATUS_PUBLISHED
                ? 'Published the article'
                : 'Moved the article back to draft';
        }

        if (array_key_exists('title', $validated) && $validated['title'] !== $post->title) {
            $parts[] = 'Updated the title';
        }

        if (array_key_exists('content', $validated) && $validated['content'] !== $post->content) {
            $parts[] = 'Edited the content';
        }

        if (array_key_exists('category_id', $validated) && (int) $validated['category_id'] !== (int) $post->category_id) {
            $parts[] = 'Changed the category';
        }

        if (array_key_exists('featured_image_url', $validated) && $validated['featured_image_url'] !== $post->featured_image_url) {
            $parts[] = 'Updated the cover image';
        }

        if ($tagIds !== null) {
            $nextTagIds = collect($tagIds)->map(fn ($id) => (int) $id)->sort()->values()->all();
            if ($nextTagIds !== $previousTagIds) {
                $parts[] = 'Updated the tags';
            }
        }

        if ($parts === []) {
            return null;
        }

        if (count($parts) === 1) {
            return $parts[0];
        }

        $last = array_pop($parts);

        return implode(', ', $parts).' and '.lcfirst($last);
    }
}
