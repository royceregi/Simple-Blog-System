# Implementation Phases

**Source:** [project.md](project.md) — Project Definition Document (PDP)  
**Project:** Modern-Day Social Publishing Platform (evolution of Simple Blog System)  
**Last updated:** June 2026

This document breaks the PDP into sequential implementation phases. Each phase has a clear goal, concrete tasks, deliverables, and acceptance criteria. Complete phases in order — later phases depend on earlier ones.

---

## Current State (Baseline)

Phase 1 (Public Read API) and Phase 4 (Public Frontend) are **complete**.

| Area | Status |
|------|--------|
| API public reads | `GET` posts, categories, tags, post comments/likes are public; mutations require `auth:sanctum` |
| Frontend public UX | Public pages fetch published content without login; `/` is the home feed; `/login` for auth |
| Post filtering | Anonymous and `?scope=public` callers receive published posts only |
| Draft visibility | Draft posts return 404 to anonymous callers; authenticated callers can view |
| Swagger | Public vs protected routes documented |
| Policies | `AuthenticatedAdminPolicy` still returns `true` for every action (Phase 3) |
| Tags | `post_tag` pivot exists; tag sync not wired (Phase 2) |
| Schema | `featured_image_url` / `read_time_minutes` optional on frontend; DB columns pending (Phase 2) |
| Comments | Public read works; create UI prompts sign-in (Phase 6 wires mutation) |
| Roles | `admin` / `moderator` helpers exist but are not enforced (Phase 3) |

---

## Phase Overview

| Phase | Name | Priority | Depends on |
|-------|------|----------|------------|
| 1 | Public Read API | Critical | — ✅ Complete |
| 2 | Schema & Data Integrity | Critical | Phase 1 |
| 3 | Authorization & Ownership | Critical | Phase 2 |
| 4 | Public Frontend Experience | Critical | Phase 1 ✅ Complete |
| 5 | Creator Workspace | High | Phase 3, 4 |
| 6 | Rich Content & Social Interaction | High | Phase 5 |
| 7 | Admin Moderation | Medium | Phase 3 |

```text
Phase 1 ──► Phase 2 ──► Phase 3 ──► Phase 5 ──► Phase 6
   │                                      ▲
   └──► Phase 4 ──────────────────────────┘
                    Phase 3 ──► Phase 7
```

---

## Phase 1 — Public Read API

**Goal:** Anonymous readers can fetch published content without a token. Write operations stay behind Sanctum.

### Tasks

#### Backend — route split (`server/routes/api.php`)

- [x] Add a public route group (no middleware) for read-only endpoints:
  - `GET /api/posts` — published posts only
  - `GET /api/posts/{post}` — published post, or draft if requester is owner (Phase 3 adds owner check; Phase 1 can return 404 for drafts)
  - `GET /api/categories`
  - `GET /api/categories/{category}`
  - `GET /api/tags`
  - `GET /api/tags/{tag}`
- [x] Keep write routes inside `auth:sanctum`:
  - `POST`, `PUT/PATCH`, `DELETE` for all resources
  - `POST /api/auth/logout`
- [x] Optionally expose public read for comments/likes on a published post (read-only subset)
  - `GET /api/posts/{post}/comments`
  - `GET /api/posts/{post}/likes`

#### Backend — controller changes

- [x] `PostController@index` — `scope=public` for authenticated callers; unauthenticated calls default to published-only
- [x] `PostController@show` — return 404 when post is draft and caller is not authenticated (403 owner check in Phase 3)
- [x] `CategoryController@index` / `TagController@index` — allow unauthenticated access; remove `Gate::authorize` from public read actions
- [x] Add query scopes on `Post` model: `scopePublished()`, `scopeOwnedBy($userId)`

#### Backend — tests

- [x] Feature test: unauthenticated `GET /api/posts` returns only published posts
- [x] Feature test: unauthenticated `GET /api/posts/{draftId}` returns 404
- [x] Feature test: unauthenticated `POST /api/posts` returns 401
- [x] Feature test: authenticated `GET /api/posts?scope=public` returns only published posts
- [x] Feature test: public comments/likes read on published posts; 404 on drafts; mutations return 401

### Deliverables

- [x] Split `api.php` with public GET routes and protected mutation routes
- [x] Published-only filtering on public post listing
- [x] Passing API feature tests for public read boundary
- [x] Swagger docs updated to mark public vs protected routes

### Acceptance criteria

- [x] Unauthenticated `GET /api/posts` returns 200 with zero draft rows
- [x] Unauthenticated write attempts return 401
- [x] Swagger docs updated to mark public vs protected routes

### Files touched

- `server/routes/api.php`
- `server/app/Http/Controllers/PostController.php`
- `server/app/Http/Controllers/CategoryController.php`
- `server/app/Http/Controllers/TagController.php`
- `server/app/Http/Controllers/AuthController.php`
- `server/app/Http/Controllers/CommentController.php`
- `server/app/Http/Controllers/LikeController.php`
- `server/app/Http/Middleware/OptionalSanctumAuthentication.php`
- `server/app/Models/Post.php`
- `server/app/Swagger/OpenApi.php`
- `server/bootstrap/app.php`
- `server/tests/Feature/PublicPostAccessTest.php`
- `server/storage/api-docs/api-docs.json`

---

## Phase 2 — Schema & Data Integrity

**Goal:** Extend the data model for modern publishing UX and fix the tag relationship gap.

### Tasks

#### Database migrations

- [ ] Add `featured_image_url` — `string`, nullable, on `posts`
- [ ] Add `read_time_minutes` — `unsignedInteger`, default `1`, on `posts`
- [ ] Add database check constraint on `posts.status` — only `'draft'` or `'published'`
- [ ] (Optional) Index `posts.status` for public feed queries

#### Model updates

- [ ] Add new fields to `Post` `$fillable`
- [ ] Add accessor or service method to compute `read_time_minutes` from word count on save (if not sent by client)

#### Tag sync

- [ ] Accept `tag_ids` array in `PostController@store` and `@update`
- [ ] Call `$post->tags()->sync($validated['tag_ids'] ?? [])` after create/update
- [ ] Validate `tag_ids.*` exists in `tags` table
- [ ] Include tags in all post API responses (already eager-loaded)

#### Seeders

- [ ] Extend `DatabaseSeeder` with sample categories, tags, and published posts (with featured images) for local dev

### Deliverables

- Three new migrations applied
- Tag assignment working end-to-end via API
- Sample seed data for public feed development

### Acceptance criteria

- Creating a post with `tag_ids: [1, 2]` persists pivot rows
- Updating a post replaces tag associations via sync
- Invalid `status` values rejected at DB or validation layer
- `read_time_minutes` populated automatically when omitted

### Files to touch

- `server/database/migrations/` (new)
- `server/app/Models/Post.php`
- `server/app/Http/Controllers/PostController.php`
- `server/database/seeders/DatabaseSeeder.php`
- `client/src/services/blog-api.ts` (send `tag_ids`, map new fields)

---

## Phase 3 — Authorization & Ownership

**Goal:** Enforce creator isolation and admin override. Eliminate horizontal privilege escalation.

### Tasks

#### Policy refactor

- [ ] Replace `AuthenticatedAdminPolicy` universal `true` with resource-specific policies:
  - `PostPolicy` — owner can CRUD own posts; admin can CRUD any
  - `CommentPolicy` — author can update/delete own comment; admin can delete any
  - `LikePolicy` — user can delete own like; admin can delete any
  - `CategoryPolicy` / `TagPolicy` — read public; create/update/delete admin only (or creator for tags they use — decide in PDP review)
- [ ] Register policies in `AuthServiceProvider`

#### Post authorization rules (from PDP)

```php
// update
return $user->id === $post->user_id || $user->isAdmin();

// destroy
return $user->id === $post->user_id || $user->isAdmin();

// view (draft)
return $post->status === 'published'
    || $user?->id === $post->user_id
    || $user?->isAdmin();
```

#### Controller hardening

- [ ] `PostController@store` — set `user_id = auth()->id()`; ignore client-supplied `user_id`
- [ ] All mutation controllers — enforce policies via `Gate::authorize`
- [ ] `PostController@show` — apply draft visibility rule (403 for non-owner on draft)

#### Admin middleware (optional helper)

- [ ] Create `EnsureUserIsAdmin` middleware for admin-only routes (Phase 7)
- [ ] Apply to category/tag destructive actions if those remain admin-only

#### Tests

- [ ] Creator A cannot update Creator B's post → 403
- [ ] Creator A cannot delete Creator B's post → 403
- [ ] Admin can delete any post → 204
- [ ] Non-owner cannot view draft post → 403
- [ ] Anonymous user can view published post → 200

### Deliverables

- Resource-specific policies with ownership and admin rules
- `user_id` auto-assigned on post creation
- Full policy test suite

### Acceptance criteria

- **PDP metric:** 100% of horizontal privilege escalation attempts return 403
- No policy method returns unconditional `true`
- OpenAPI/Swagger annotations reflect auth requirements per route

### Files to touch

- `server/app/Policies/` (new policy files)
- `server/app/Providers/AuthServiceProvider.php`
- `server/app/Http/Controllers/PostController.php`
- `server/app/Http/Controllers/CommentController.php`
- `server/app/Http/Controllers/LikeController.php`
- `server/tests/Feature/` (policy tests)

---

## Phase 4 — Public Frontend Experience

**Goal:** Anonymous readers can browse the platform with zero login friction. Typography-first reading UI.

**Depends on:** Phase 1 (public API)

### Tasks

#### HTTP layer

- [x] Update `services/http.ts` — `auth: 'none' | 'optional' | 'required'`; public GETs omit Bearer token
- [x] Split `blog-api.ts` into public fetch helpers vs authenticated mutation helpers
- [x] Handle 401 gracefully on public pages (no redirect to login)

#### Routing & guards

- [x] Remove auth dependency from public pages (`/`, `/posts`, `/posts/:id`, archives, `/search`)
- [x] Change landing route: `/` → public home feed; login moved to `/login`
- [x] Update `GuestRoute` — only wraps `/login` and `/register`
- [x] Public layout — show "Sign in" / "Get started" CTAs instead of requiring auth to view content

#### React Query

- [x] Public queries use unauthenticated fetch (no Bearer header)
- [x] Cache keys prefixed with `public` for anonymous reads

#### UI — public home feed (Epic 01)

- [x] Home page: hero + published post grid/list
- [x] Post cards: cover image placeholder / `featured_image_url`, title, excerpt, tags, read time, author
- [x] Category/tag archive pages: consume public API, updated copy
- [x] Search page: query public published posts with dynamic category filters
- [x] Post detail: featured image area, read time, share link button, public comments
- [x] Skeleton loaders and empty/error states for zero-auth flow

#### Theme

- [x] Dark mode card layouts use fixed `aspect-ratio` placeholders to prevent layout shift

### Deliverables

- [x] Public routes work without login
- [x] Home feed and archives powered by public API
- [x] Post cards with cover image and read-time metadata

### Acceptance criteria

- [x] **PDP metric:** Unauthenticated page views on public articles hit 100% resolution with zero auth redirects
- [x] Fixed aspect-ratio image areas prevent layout shift
- [x] Anonymous user can share a post URL and recipient can read it without account

### Files touched

- `client/src/routes/app-router.tsx`
- `client/src/routes/route-guards.tsx`
- `client/src/services/http.ts`
- `client/src/services/blog-api.ts`
- `client/src/hooks/use-blog-queries.ts`
- `client/src/pages/home-page.tsx`
- `client/src/pages/blog-index-page.tsx`
- `client/src/pages/post-detail-page.tsx`
- `client/src/pages/archive-page.tsx`
- `client/src/pages/search-results-page.tsx`
- `client/src/pages/register-page.tsx`
- `client/src/components/post-list-card.tsx`
- `client/src/layouts/public-layout.tsx`

---

## Phase 5 — Creator Workspace

**Goal:** Registered creators manage only their own stories in an isolated dashboard.

**Depends on:** Phase 3 (ownership policies), Phase 4 (public site stable)

### Tasks

#### Backend

- [ ] Add `GET /api/me/posts` or filter `GET /api/posts?mine=1` (authenticated) — returns all statuses for current user only
- [ ] Ensure create/update/delete respect Phase 3 policies

#### Frontend — dashboard scope

- [ ] Rename or restructure admin area → **Creator workspace** (`/dashboard` or keep `/admin` with scoped data)
- [ ] Post list: show only current user's posts (draft + published)
- [ ] Post form: featured image URL field, tag multi-select (from Phase 2), status toggle
- [ ] Remove global post management UI for non-admin creators
- [ ] Display computed read time on post preview

#### Auth UX

- [ ] After login, redirect creators to `/dashboard` (not generic `/posts` unless they choose reader mode)
- [ ] Header: "Write" / "Dashboard" link for authenticated creators

#### Route protection

- [ ] `ProtectedRoute` guards creator workspace
- [ ] Optional: `AdminRoute` guard (Phase 7) for platform admin pages

### Deliverables

- Creator-scoped post list and forms
- Tag assignment in post create/edit UI
- Featured image support in forms and previews

### Acceptance criteria

- Creator sees only their posts in dashboard
- Creator cannot access another creator's edit URL (API returns 403, UI shows error state)
- Published post edits appear on public feed after save

### Files to touch

- `server/routes/api.php`
- `server/app/Http/Controllers/PostController.php`
- `client/src/pages/admin-posts-page.tsx`
- `client/src/pages/admin-post-form-page.tsx`
- `client/src/hooks/use-blog-queries.ts`
- `client/src/layouts/dashboard-layout.tsx`
- `client/src/routes/app-router.tsx`

---

## Phase 6 — Rich Content & Social Interaction

**Goal:** Modern reading/writing experience with markdown, images, live comments, and engagement.

**Depends on:** Phase 5

### Tasks

#### Rich content (Epic 03)

- [ ] Replace plain textarea with markdown editor in post form (e.g. `@uiw/react-md-editor` or `react-markdown` + toolbar)
- [ ] Render post body as markdown on public post detail (`react-markdown` + sanitization)
- [ ] Support inline image URLs in markdown content
- [ ] Validate/sanitize rendered HTML to prevent XSS

#### Comments (Epic 03)

- [ ] Wire post detail comment form to `createComment` mutation
- [ ] Require auth to comment; show sign-in prompt for anonymous users
- [ ] Optimistic update or refetch comments via TanStack Query
- [ ] Display comment author name and timestamp

#### Likes (Epic 03)

- [ ] Add like button on post detail (authenticated)
- [ ] Prevent duplicate likes (DB unique constraint already exists)
- [ ] Show like count on post cards and detail page
- [ ] Unlike action (delete own like)

#### Public comment read

- [ ] Expose `GET /api/posts/{post}/comments` as public read for published posts (or include in post show payload)

### Deliverables

- Markdown editor and renderer
- Working comment submission
- Like/unlike on post detail

### Acceptance criteria

- Creator can write markdown with headings, links, and images
- Public post renders markdown correctly in responsive layout
- Authenticated reader can comment and like; counts update without full page reload
- Anonymous reader sees comments and like counts (read-only)

### Files to touch

- `client/package.json` (add markdown dependencies)
- `client/src/pages/post-detail-page.tsx`
- `client/src/pages/admin-post-form-page.tsx`
- `client/src/hooks/use-blog-mutations.ts`
- `server/routes/api.php` (optional nested comment route)
- `server/app/Http/Controllers/CommentController.php`

---

## Phase 7 — Admin Moderation

**Goal:** Platform administrators can moderate global content, manage taxonomy, and restrict bad actors.

**Depends on:** Phase 3 (role-based policies)

### Tasks

#### Backend

- [ ] `EnsureUserIsAdmin` middleware on admin-only route group
- [ ] Admin routes:
  - `GET /api/admin/posts` — all posts (all statuses, all authors)
  - `DELETE /api/admin/comments/{comment}` — remove spam/abuse
  - `POST/PUT/DELETE /api/categories`, `/api/tags` — global taxonomy (if restricted to admin)
  - `PATCH /api/admin/users/{user}/restrict` — suspend/ban user (new field: `users.is_restricted` or `status`)
- [ ] Admin policy methods: `isAdmin()` checks on destructive cross-user actions

#### Frontend

- [ ] `AdminRoute` guard — checks `user.role === 'admin'`
- [ ] Admin dashboard: all posts table, flag/delete actions
- [ ] Comment moderation view: list all comments, delete action
- [ ] Category/tag management (move from creator workspace if admin-only)
- [ ] User restriction UI (optional for v1)

#### Audit & safety

- [ ] Confirm deleted spam comments disappear from public post detail
- [ ] Restricted users cannot login or receive 403 on mutations

### Deliverables

- Admin-only route group and UI
- Global content moderation screens
- Taxonomy management for admins

### Acceptance criteria

- Non-admin receives 403 on admin routes
- Admin can delete any comment and any post
- Admin can manage categories and tags globally

### Files to touch

- `server/app/Http/Middleware/EnsureUserIsAdmin.php` (new)
- `server/routes/api.php`
- `server/bootstrap/app.php` (middleware alias)
- `client/src/routes/route-guards.tsx`
- `client/src/pages/admin-dashboard-page.tsx`
- `client/src/pages/admin-resource-pages.tsx`

---

## Cross-Phase Checklist

Track these across all phases:

| Item | Phase |
|------|-------|
| Update Swagger / OpenAPI annotations | 1, 3, 7 |
| Update `project.md` status section | After each phase |
| Add API feature tests | 1, 3 |
| Add frontend error states (403, 404) | 3, 4, 5 |
| Remove unused `admin` database table or implement it | 7 |
| Add factories for Post, Category, Tag | 2 |
| PostgreSQL + SQLite test parity | 1 |

---

## Success Metrics (from PDP)

| Metric | Target | Verified in phase |
|--------|--------|-------------------|
| Frictionless public reading | 100% public post views without auth redirect | Phase 4 |
| Security boundary | 100% cross-user mutation attempts → 403 | Phase 3 |
| Visual performance | Featured images render without layout shift | Phase 4 |
| Creator isolation | Creators manage only own content | Phase 5 |
| Social engagement | Comments and likes work live | Phase 6 |
| Admin moderation | Admins can moderate globally | Phase 7 |

---

## Suggested Execution Order

```text
Sprint 1   → Phase 1 + Phase 2 (public API + schema)
Sprint 2   → Phase 3 (policies & ownership)
Sprint 3   → Phase 4 (public frontend)
Sprint 4   → Phase 5 (creator workspace)
Sprint 5   → Phase 6 (markdown, comments, likes)
Sprint 6   → Phase 7 (admin moderation)
```

Phases 1 and 2 can run in parallel if two developers are available. Phase 4 can start as soon as Phase 1 is complete (does not require Phase 2 for basic public reading).

---

## Related Documents

- [project.md](project.md) — Project Definition Document (vision, personas, epics)
- [README.md](README.md) — Quick start and repo overview
- [server/README.md](server/README.md) — API endpoint reference (update after Phase 1)
