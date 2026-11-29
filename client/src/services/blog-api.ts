import { publicRequest, request } from '@/services/http';

export interface ApiUser {
  id: number;
  name: string;
  username?: string | null;
  email?: string;
  role?: string;
  readme?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  website?: string | null;
  location?: string | null;
  is_restricted?: boolean;
  created_at?: string;
  updated_at?: string;
  posts_count?: number;
  posts?: ApiPost[];
}

export interface AdminUserRecord {
  id: number;
  name: string;
  email: string;
  role: string;
  is_restricted: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface BlogUserProfile {
  id: number;
  name: string;
  username?: string | null;
  email?: string;
  role?: string;
  readme?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  website?: string | null;
  location?: string | null;
  createdAt: string;
  postsCount: number;
  posts: BlogPostSummary[];
}

export interface UpdateUserProfileInput {
  name?: string;
  username?: string | null;
  email?: string;
  readme?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  website?: string | null;
  location?: string | null;
  password?: string;
  password_confirmation?: string;
}

export interface ApiReport {
  id: number;
  user_id: number;
  post_id: number;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed' | string;
  created_at?: string;
  user?: { id: number; name: string; email?: string };
  post?: { id: number; title: string; status?: string; user_id?: number };
}

export interface SystemSettings {
  site_name: string;
  site_tagline: string;
  allow_registration: string;
  default_comments_enabled: string;
}

export interface ApiCategory {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface ApiTag {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface ApiComment {
  id: number;
  content: string;
  user_id: number;
  post_id: number;
  created_at?: string;
  updated_at?: string;
  user?: ApiUser;
}

export interface CreateCategoryInput {
  name: string;
}

export type UpdateCategoryInput = CreateCategoryInput;

export interface CreateTagInput {
  name: string;
}

export type UpdateTagInput = CreateTagInput;

export interface CreateCommentInput {
  content: string;
  post_id: number;
  parent_id?: number | null;
  /** @deprecated Ignored by API — ownership comes from the auth token. */
  user_id?: number;
}

export interface UpdateCommentInput {
  content: string;
}

export interface CreateLikeInput {
  post_id: number;
  /** @deprecated Ignored by API — ownership comes from the auth token. */
  user_id?: number;
}

export interface UpdateLikeInput {
  user_id: number;
  post_id: number;
}

export interface CreatePostInput {
  title: string;
  content: string;
  /** Always saved as draft by the API; optional for callers. */
  status?: 'draft' | 'published';
  category_id: number;
  tag_ids?: number[];
  featured_image_url?: string | null;
  read_time_minutes?: number;
  /** @deprecated Ignored by API — ownership comes from the auth token. */
  user_id?: number;
}

export interface UpdatePostInput {
  title?: string;
  content?: string;
  status?: 'draft' | 'published';
  user_id?: number;
  category_id?: number;
  tag_ids?: number[];
  featured_image_url?: string | null;
  read_time_minutes?: number;
}

export interface ApiLike {
  id: number;
  user_id: number;
  post_id: number;
  created_at?: string;
  updated_at?: string;
  user?: ApiUser;
}

export interface BlogLikeSummary {
  id: number;
  userId: number;
  postId: number;
  createdAt: string;
  description: string;
}

export interface ApiPostEditHistory {
  id: number;
  post_id: number;
  user_id: number;
  summary: string;
  created_at?: string;
  user?: ApiUser;
}

export interface ApiPost {
  id: number;
  title: string;
  content: string;
  status: 'draft' | 'published' | string;
  user_id: number;
  category_id: number;
  created_at?: string;
  updated_at?: string;
  featured_image_url?: string | null;
  read_time_minutes?: number;
  user?: ApiUser;
  category?: ApiCategory;
  tags?: ApiTag[];
  comments?: ApiComment[];
  likes?: ApiLike[];
  edit_histories?: ApiPostEditHistory[];
}

export interface BlogPostEditHistory {
  id: number;
  summary: string;
  editorName: string;
  editorId: number;
  createdAt: string;
}

export interface BlogPostSummary {
  id: number;
  title: string;
  excerpt: string;
  author: string;
  authorId?: number;
  category: string;
  tags: string[];
  publishedAt: string;
  readTime: string;
  featuredImageUrl?: string | null;
  commentCount: number;
  likeCount: number;
}

export interface BlogPostDetail extends BlogPostSummary {
  content: string;
  likes: Array<{ id: number; userId: number }>;
  status?: string;
  categoryId?: number;
  userId?: number;
  tagIds: number[];
  editHistory: BlogPostEditHistory[];
}

export interface BlogCategorySummary {
  id: number;
  name: string;
  postCount: number;
  description: string;
}

export interface BlogTagSummary {
  id: number;
  name: string;
  postCount: number;
  description: string;
}

export interface BlogCommentSummary {
  id: number;
  author: string;
  body: string;
  createdAt: string;
  status: 'published' | 'pending' | 'flagged';
}

export interface BlogFeedResponse {
  posts: BlogPostSummary[];
  categories: BlogCategorySummary[];
  tags: BlogTagSummary[];
  comments: BlogCommentSummary[];
}

function stripHtml(content: string) {
  return content
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/[#>*_`~-]/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function excerptFromContent(content: string) {
  const plain = stripHtml(content);
  return plain.length > 160 ? `${plain.slice(0, 157)}...` : plain;
}

function readTimeFromContent(content: string, readTimeMinutes?: number) {
  if (readTimeMinutes && readTimeMinutes > 0) {
    return `${readTimeMinutes} min`;
  }

  const words = stripHtml(content).split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min`;
}

function mapPost(post: ApiPost): BlogPostSummary {
  return {
    id: post.id,
    title: post.title,
    excerpt: excerptFromContent(post.content),
    author: post.user?.name ?? `User ${post.user_id}`,
    authorId: post.user_id,
    category: post.category?.name ?? `Category ${post.category_id}`,
    tags: (post.tags ?? []).map((tag) => tag.name),
    publishedAt: post.updated_at ?? post.created_at ?? new Date().toISOString(),
    readTime: readTimeFromContent(post.content, post.read_time_minutes),
    featuredImageUrl: post.featured_image_url ?? null,
    commentCount: post.comments?.length ?? 0,
    likeCount: post.likes?.length ?? 0,
  };
}

function mapUserProfile(user: ApiUser): BlogUserProfile {
  return {
    id: user.id,
    name: user.name,
    username: user.username ?? null,
    email: user.email,
    role: user.role,
    readme: user.readme ?? null,
    avatarUrl: user.avatar_url ?? null,
    bio: user.bio ?? null,
    website: user.website ?? null,
    location: user.location ?? null,
    createdAt: user.created_at ?? new Date().toISOString(),
    postsCount: user.posts_count ?? user.posts?.length ?? 0,
    posts: (user.posts ?? []).map(mapPost),
  };
}

function mapDetail(post: ApiPost): BlogPostDetail {
  const summary = mapPost(post);

  return {
    ...summary,
    content: post.content,
    likes: (post.likes ?? []).map((like) => ({
      id: like.id,
      userId: like.user_id,
    })),
    status: post.status,
    categoryId: post.category_id,
    userId: post.user_id,
    tagIds: (post.tags ?? []).map((tag) => tag.id),
    editHistory: (post.edit_histories ?? []).map((entry) => ({
      id: entry.id,
      summary: entry.summary,
      editorName: entry.user?.name ?? 'Editor',
      editorId: entry.user_id,
      createdAt: entry.created_at ?? new Date().toISOString(),
    })),
  };
}

function mapCategory(
  category: ApiCategory,
  posts: ApiPost[]
): BlogCategorySummary {
  return {
    id: category.id,
    name: category.name,
    postCount: posts.filter((post) => post.category_id === category.id).length,
    description: `Browse posts grouped under ${category.name.toLowerCase()}.`,
  };
}

function mapTag(tag: ApiTag, posts: ApiPost[]): BlogTagSummary {
  return {
    id: tag.id,
    name: tag.name,
    postCount: posts.filter((post) =>
      (post.tags ?? []).some((item) => item.id === tag.id)
    ).length,
    description: `Posts tagged with ${tag.name.toLowerCase()}.`,
  };
}

function mapComment(comment: ApiComment): BlogCommentSummary {
  return {
    id: comment.id,
    author: comment.user?.name ?? `User ${comment.user_id}`,
    body: comment.content,
    createdAt: comment.created_at ?? new Date().toISOString(),
    status: 'published',
  };
}

export const blogApi = {
  getPublicPostRecords: async () => {
    return publicRequest<ApiPost[]>('/posts');
  },
  getPublicPosts: async () => {
    const posts = await blogApi.getPublicPostRecords();

    return posts.map(mapPost);
  },
  getFeaturedPosts: async () => {
    const posts = await blogApi.getPublicPostRecords();

    return posts.slice(0, 3).map(mapPost);
  },
  getPublicPost: async (identifier: string | number) => {
    // Optional auth so owners/admins can open their own drafts.
    const post = await request<ApiPost>(`/posts/${identifier}`, {
      auth: 'optional',
    });

    return mapDetail(post);
  },
  getPublicUser: async (identifier: string | number) => {
    const user = await request<ApiUser>(`/users/${identifier}`, {
      auth: 'optional',
    });

    return mapUserProfile(user);
  },
  updateUserProfile: async (
    identifier: string | number,
    input: UpdateUserProfileInput
  ) => {
    const body: UpdateUserProfileInput = {};

    if (input.name !== undefined) {
      body.name = input.name;
    }
    if (input.username !== undefined) {
      body.username = input.username;
    }
    if (input.email !== undefined) {
      body.email = input.email;
    }
    if (input.readme !== undefined) {
      body.readme = input.readme;
    }
    if (input.avatar_url !== undefined) {
      body.avatar_url = input.avatar_url;
    }
    if (input.bio !== undefined) {
      body.bio = input.bio;
    }
    if (input.website !== undefined) {
      body.website = input.website;
    }
    if (input.location !== undefined) {
      body.location = input.location;
    }
    if (input.password) {
      body.password = input.password;
      body.password_confirmation = input.password_confirmation;
    }

    const user = await request<ApiUser>(`/users/${identifier}`, {
      method: 'PATCH',
      body,
      auth: 'required',
    });

    return mapUserProfile(user);
  },
  getPostComments: async (identifier: string | number) => {
    const comments = await request<ApiComment[]>(
      `/posts/${identifier}/comments`,
      { auth: 'optional' }
    );

    return comments.map(mapComment);
  },
  getPublicFeed: async (): Promise<BlogFeedResponse> => {
    const [posts, categories, tags] = await Promise.all([
      blogApi.getFeaturedPosts(),
      blogApi.getPublicCategories(),
      blogApi.getPublicTags(),
    ]);

    return { posts, categories, tags, comments: [] };
  },
  getPostRecords: async () => {
    return request<ApiPost[]>('/posts');
  },
  getMyPostRecords: async () => {
    return request<ApiPost[]>('/me/posts', { auth: 'required' });
  },
  getAdminPostRecords: async () => {
    return request<ApiPost[]>('/admin/posts', { auth: 'required' });
  },
  getAdminCommentRecords: async () => {
    return request<ApiComment[]>('/admin/comments', { auth: 'required' });
  },
  deleteAdminComment: async (identifier: string | number) => {
    return request<void>(`/admin/comments/${identifier}`, {
      method: 'DELETE',
      auth: 'required',
    });
  },
  getAdminUsers: async () => {
    return request<AdminUserRecord[]>('/admin/users', { auth: 'required' });
  },
  restrictAdminUser: async (
    identifier: string | number,
    isRestricted: boolean
  ) => {
    return request<AdminUserRecord>(`/admin/users/${identifier}/restrict`, {
      method: 'PATCH',
      body: { is_restricted: isRestricted },
      auth: 'required',
    });
  },
  getPosts: async () => {
    return blogApi.getPublicPosts();
  },
  getPost: async (identifier: string | number) => {
    const post = await request<ApiPost>(`/posts/${identifier}`);

    return mapDetail(post);
  },
  getPostRecord: async (identifier: string | number) => {
    return request<ApiPost>(`/posts/${identifier}`);
  },
  createPost: async (input: CreatePostInput) => {
    return request<ApiPost>('/posts', {
      method: 'POST',
      body: {
        title: input.title,
        content: input.content,
        status: input.status,
        category_id: input.category_id,
        ...(input.tag_ids !== undefined ? { tag_ids: input.tag_ids } : {}),
        ...(input.featured_image_url !== undefined
          ? { featured_image_url: input.featured_image_url }
          : {}),
        ...(input.read_time_minutes !== undefined
          ? { read_time_minutes: input.read_time_minutes }
          : {}),
      },
    });
  },
  updatePost: async (identifier: string | number, input: UpdatePostInput) => {
    return request<ApiPost>(`/posts/${identifier}`, {
      method: 'PATCH',
      body: input,
    });
  },
  deletePost: async (identifier: string | number) => {
    return request<void>(`/posts/${identifier}`, {
      method: 'DELETE',
    });
  },
  getPublicCategories: async () => {
    const [categories, posts] = await Promise.all([
      publicRequest<ApiCategory[]>('/categories'),
      blogApi.getPublicPostRecords(),
    ]);

    return categories.map((category) => mapCategory(category, posts));
  },
  getPublicTags: async () => {
    const [tags, posts] = await Promise.all([
      publicRequest<ApiTag[]>('/tags'),
      blogApi.getPublicPostRecords(),
    ]);

    return tags.map((tag) => mapTag(tag, posts));
  },
  getCategories: async () => {
    return blogApi.getPublicCategories();
  },
  getCategoryRecords: async () => {
    return request<ApiCategory[]>('/categories');
  },
  getCategoryRecord: async (identifier: string | number) => {
    return request<ApiCategory>(`/categories/${identifier}`);
  },
  createCategory: async (input: CreateCategoryInput) => {
    return request<ApiCategory>('/categories', {
      method: 'POST',
      body: input,
    });
  },
  updateCategory: async (
    identifier: string | number,
    input: UpdateCategoryInput
  ) => {
    return request<ApiCategory>(`/categories/${identifier}`, {
      method: 'PATCH',
      body: input,
    });
  },
  deleteCategory: async (identifier: string | number) => {
    return request<void>(`/categories/${identifier}`, {
      method: 'DELETE',
    });
  },
  getTags: async () => {
    return blogApi.getPublicTags();
  },
  getTagRecords: async () => {
    return request<ApiTag[]>('/tags');
  },
  getTagRecord: async (identifier: string | number) => {
    return request<ApiTag>(`/tags/${identifier}`);
  },
  createTag: async (input: CreateTagInput) => {
    return request<ApiTag>('/tags', {
      method: 'POST',
      body: input,
    });
  },
  updateTag: async (identifier: string | number, input: UpdateTagInput) => {
    return request<ApiTag>(`/tags/${identifier}`, {
      method: 'PATCH',
      body: input,
    });
  },
  deleteTag: async (identifier: string | number) => {
    return request<void>(`/tags/${identifier}`, {
      method: 'DELETE',
    });
  },
  getComments: async () => {
    const comments = await request<ApiComment[]>('/comments');

    return comments.map(mapComment);
  },
  getCommentRecords: async () => {
    return request<ApiComment[]>('/comments');
  },
  getCommentRecord: async (identifier: string | number) => {
    return request<ApiComment>(`/comments/${identifier}`);
  },
  createComment: async (input: CreateCommentInput) => {
    return request<ApiComment>('/comments', {
      method: 'POST',
      body: {
        content: input.content,
        post_id: input.post_id,
        ...(input.parent_id ? { parent_id: input.parent_id } : {}),
      },
    });
  },
  getMyComments: async () => {
    return request<Array<ApiComment & { post?: { id: number; title: string; slug?: string; status?: string } }>>(
      '/me/comments',
      { auth: 'required' }
    );
  },
  updateComment: async (
    identifier: string | number,
    input: UpdateCommentInput
  ) => {
    return request<ApiComment>(`/comments/${identifier}`, {
      method: 'PATCH',
      body: input,
    });
  },
  deleteComment: async (identifier: string | number) => {
    return request<void>(`/comments/${identifier}`, {
      method: 'DELETE',
    });
  },
  getLikeRecords: async () => {
    return request<ApiLike[]>('/likes');
  },
  getLikeRecord: async (identifier: string | number) => {
    return request<ApiLike>(`/likes/${identifier}`);
  },
  getLikes: async (): Promise<BlogLikeSummary[]> => {
    const likes = await request<ApiLike[]>('/likes');

    return likes.map((like) => ({
      id: like.id,
      userId: like.user_id,
      postId: like.post_id,
      createdAt: like.created_at ?? new Date().toISOString(),
      description: `User ${like.user_id} liked post ${like.post_id}.`,
    }));
  },
  createLike: async (input: CreateLikeInput) => {
    return request<ApiLike>('/likes', {
      method: 'POST',
      body: {
        post_id: input.post_id,
      },
    });
  },
  updateLike: async (identifier: string | number, input: UpdateLikeInput) => {
    return request<ApiLike>(`/likes/${identifier}`, {
      method: 'PATCH',
      body: input,
    });
  },
  deleteLike: async (identifier: string | number) => {
    return request<void>(`/likes/${identifier}`, {
      method: 'DELETE',
    });
  },
  getFeed: async (): Promise<BlogFeedResponse> => {
    return blogApi.getPublicFeed();
  },
  deleteUserAccount: async (userId: number | string) => {
    return request<void>(`/users/${userId}`, {
      method: 'DELETE',
      auth: 'required',
    });
  },
  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request<{ path: string; url: string }>('/uploads', {
      method: 'POST',
      body: formData,
      auth: 'required',
    });
  },
  getMyBookmarks: async () => {
    const posts = await request<ApiPost[]>('/me/bookmarks', { auth: 'required' });
    return posts.map(mapPost);
  },
  addBookmark: async (postId: number) => {
    return request<{ id: number; post_id: number }>('/bookmarks', {
      method: 'POST',
      body: { post_id: postId },
      auth: 'required',
    });
  },
  removeBookmark: async (postId: number) => {
    return request<void>(`/bookmarks/${postId}`, {
      method: 'DELETE',
      auth: 'required',
    });
  },
  getMyFollows: async () => {
    return request<Array<{ id: number; following_id: number; following?: ApiUser }>>(
      '/me/follows',
      { auth: 'required' }
    );
  },
  followUser: async (userId: number) => {
    return request<{ id: number; following_id: number }>(`/users/${userId}/follow`, {
      method: 'POST',
      auth: 'required',
    });
  },
  unfollowUser: async (userId: number) => {
    return request<void>(`/users/${userId}/follow`, {
      method: 'DELETE',
      auth: 'required',
    });
  },
  createReport: async (postId: number, reason: string) => {
    return request<ApiReport>('/reports', {
      method: 'POST',
      body: { post_id: postId, reason },
      auth: 'required',
    });
  },
  getAdminReports: async () => {
    return request<ApiReport[]>('/admin/reports', { auth: 'required' });
  },
  updateAdminReport: async (
    reportId: number,
    status: 'open' | 'resolved' | 'dismissed'
  ) => {
    return request<ApiReport>(`/admin/reports/${reportId}`, {
      method: 'PATCH',
      body: { status },
      auth: 'required',
    });
  },
  getSettings: async () => {
    return publicRequest<SystemSettings>('/settings');
  },
  updateAdminSettings: async (input: {
    site_name?: string;
    site_tagline?: string;
    allow_registration?: boolean;
    default_comments_enabled?: boolean;
  }) => {
    return request<SystemSettings>('/admin/settings', {
      method: 'PATCH',
      body: input,
      auth: 'required',
    });
  },
  submitContact: async (input: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => {
    return publicRequest<{ message: string; id: number }>('/contact', {
      method: 'POST',
      body: input,
    });
  },
};
