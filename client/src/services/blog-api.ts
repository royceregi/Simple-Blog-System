import { publicRequest, request } from "@/services/http";

export interface ApiUser {
  id: number;
  name: string;
  email?: string;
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
  user_id: number;
  post_id: number;
}

export interface UpdateCommentInput {
  content: string;
}

export interface CreateLikeInput {
  user_id: number;
  post_id: number;
}

export interface UpdateLikeInput {
  user_id: number;
  post_id: number;
}

export interface CreatePostInput {
  title: string;
  content: string;
  status: "draft" | "published";
  user_id: number;
  category_id: number;
}

export interface UpdatePostInput {
  title?: string;
  content?: string;
  status?: "draft" | "published";
  user_id?: number;
  category_id?: number;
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

export interface ApiPost {
  id: number;
  title: string;
  content: string;
  status: "draft" | "published" | string;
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
}

export interface BlogPostSummary {
  id: number;
  title: string;
  excerpt: string;
  author: string;
  category: string;
  tags: string[];
  publishedAt: string;
  readTime: string;
  featuredImageUrl?: string | null;
}

export interface BlogPostDetail extends BlogPostSummary {
  content: string;
  commentCount: number;
  likeCount: number;
  status?: string;
  categoryId?: number;
  userId?: number;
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
  status: "published" | "pending" | "flagged";
}

export interface BlogFeedResponse {
  posts: BlogPostSummary[];
  categories: BlogCategorySummary[];
  tags: BlogTagSummary[];
  comments: BlogCommentSummary[];
}

function stripHtml(content: string) {
  return content
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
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
    category: post.category?.name ?? `Category ${post.category_id}`,
    tags: (post.tags ?? []).map((tag) => tag.name),
    publishedAt: post.updated_at ?? post.created_at ?? new Date().toISOString(),
    readTime: readTimeFromContent(post.content, post.read_time_minutes),
    featuredImageUrl: post.featured_image_url ?? null,
  };
}

function mapDetail(post: ApiPost): BlogPostDetail {
  const summary = mapPost(post);

  return {
    ...summary,
    content: post.content,
    commentCount: post.comments?.length ?? 0,
    likeCount: post.likes?.length ?? 0,
    status: post.status,
    categoryId: post.category_id,
    userId: post.user_id,
  };
}

function mapCategory(
  category: ApiCategory,
  posts: ApiPost[],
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
      (post.tags ?? []).some((item) => item.id === tag.id),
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
    status: "published",
  };
}

export const blogApi = {
  getPublicPostRecords: async () => {
    return publicRequest<ApiPost[]>("/posts");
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
    const post = await publicRequest<ApiPost>(`/posts/${identifier}`);

    return mapDetail(post);
  },
  getPostComments: async (identifier: string | number) => {
    const comments = await publicRequest<ApiComment[]>(
      `/posts/${identifier}/comments`,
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
    return request<ApiPost[]>("/posts");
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
    return request<ApiPost>("/posts", {
      method: "POST",
      body: input,
    });
  },
  updatePost: async (identifier: string | number, input: UpdatePostInput) => {
    return request<ApiPost>(`/posts/${identifier}`, {
      method: "PATCH",
      body: input,
    });
  },
  deletePost: async (identifier: string | number) => {
    return request<void>(`/posts/${identifier}`, {
      method: "DELETE",
    });
  },
  getPublicCategories: async () => {
    const [categories, posts] = await Promise.all([
      publicRequest<ApiCategory[]>("/categories"),
      blogApi.getPublicPostRecords(),
    ]);

    return categories.map((category) => mapCategory(category, posts));
  },
  getPublicTags: async () => {
    const [tags, posts] = await Promise.all([
      publicRequest<ApiTag[]>("/tags"),
      blogApi.getPublicPostRecords(),
    ]);

    return tags.map((tag) => mapTag(tag, posts));
  },
  getCategories: async () => {
    return blogApi.getPublicCategories();
  },
  getCategoryRecords: async () => {
    return request<ApiCategory[]>("/categories");
  },
  getCategoryRecord: async (identifier: string | number) => {
    return request<ApiCategory>(`/categories/${identifier}`);
  },
  createCategory: async (input: CreateCategoryInput) => {
    return request<ApiCategory>("/categories", {
      method: "POST",
      body: input,
    });
  },
  updateCategory: async (
    identifier: string | number,
    input: UpdateCategoryInput,
  ) => {
    return request<ApiCategory>(`/categories/${identifier}`, {
      method: "PATCH",
      body: input,
    });
  },
  deleteCategory: async (identifier: string | number) => {
    return request<void>(`/categories/${identifier}`, {
      method: "DELETE",
    });
  },
  getTags: async () => {
    return blogApi.getPublicTags();
  },
  getTagRecords: async () => {
    return request<ApiTag[]>("/tags");
  },
  getTagRecord: async (identifier: string | number) => {
    return request<ApiTag>(`/tags/${identifier}`);
  },
  createTag: async (input: CreateTagInput) => {
    return request<ApiTag>("/tags", {
      method: "POST",
      body: input,
    });
  },
  updateTag: async (identifier: string | number, input: UpdateTagInput) => {
    return request<ApiTag>(`/tags/${identifier}`, {
      method: "PATCH",
      body: input,
    });
  },
  deleteTag: async (identifier: string | number) => {
    return request<void>(`/tags/${identifier}`, {
      method: "DELETE",
    });
  },
  getComments: async () => {
    const comments = await request<ApiComment[]>("/comments");

    return comments.map(mapComment);
  },
  getCommentRecords: async () => {
    return request<ApiComment[]>("/comments");
  },
  getCommentRecord: async (identifier: string | number) => {
    return request<ApiComment>(`/comments/${identifier}`);
  },
  createComment: async (input: CreateCommentInput) => {
    return request<ApiComment>("/comments", {
      method: "POST",
      body: input,
    });
  },
  updateComment: async (
    identifier: string | number,
    input: UpdateCommentInput,
  ) => {
    return request<ApiComment>(`/comments/${identifier}`, {
      method: "PATCH",
      body: input,
    });
  },
  deleteComment: async (identifier: string | number) => {
    return request<void>(`/comments/${identifier}`, {
      method: "DELETE",
    });
  },
  getLikeRecords: async () => {
    return request<ApiLike[]>("/likes");
  },
  getLikeRecord: async (identifier: string | number) => {
    return request<ApiLike>(`/likes/${identifier}`);
  },
  getLikes: async (): Promise<BlogLikeSummary[]> => {
    const likes = await request<ApiLike[]>("/likes");

    return likes.map((like) => ({
      id: like.id,
      userId: like.user_id,
      postId: like.post_id,
      createdAt: like.created_at ?? new Date().toISOString(),
      description: `User ${like.user_id} liked post ${like.post_id}.`,
    }));
  },
  createLike: async (input: CreateLikeInput) => {
    return request<ApiLike>("/likes", {
      method: "POST",
      body: input,
    });
  },
  updateLike: async (identifier: string | number, input: UpdateLikeInput) => {
    return request<ApiLike>(`/likes/${identifier}`, {
      method: "PATCH",
      body: input,
    });
  },
  deleteLike: async (identifier: string | number) => {
    return request<void>(`/likes/${identifier}`, {
      method: "DELETE",
    });
  },
  getFeed: async (): Promise<BlogFeedResponse> => {
    return blogApi.getPublicFeed();
  },
};
