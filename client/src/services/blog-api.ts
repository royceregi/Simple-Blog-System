import { request } from "@/services/http";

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

export interface ApiLike {
  id: number;
  user_id: number;
  post_id: number;
  created_at?: string;
  updated_at?: string;
  user?: ApiUser;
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
}

export interface BlogPostDetail extends BlogPostSummary {
  content: string;
  commentCount: number;
  likeCount: number;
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

function normalizeStatus(status: string) {
  return status === "published";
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

function readTimeFromContent(content: string) {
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
    readTime: readTimeFromContent(post.content),
  };
}

function mapDetail(post: ApiPost): BlogPostDetail {
  const summary = mapPost(post);

  return {
    ...summary,
    content: post.content,
    commentCount: post.comments?.length ?? 0,
    likeCount: post.likes?.length ?? 0,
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
  getPosts: async () => {
    const posts = await request<ApiPost[]>("/posts");

    return posts.map(mapPost);
  },
  getFeaturedPosts: async () => {
    const posts = await request<ApiPost[]>("/posts");

    return posts
      .filter((post) => normalizeStatus(post.status))
      .slice(0, 3)
      .map(mapPost);
  },
  getPost: async (identifier: string | number) => {
    const post = await request<ApiPost>(`/posts/${identifier}`);

    return mapDetail(post);
  },
  getCategories: async () => {
    const [categories, posts] = await Promise.all([
      request<ApiCategory[]>("/categories"),
      request<ApiPost[]>("/posts"),
    ]);

    return categories.map((category) => mapCategory(category, posts));
  },
  getTags: async () => {
    const [tags, posts] = await Promise.all([
      request<ApiTag[]>("/tags"),
      request<ApiPost[]>("/posts"),
    ]);

    return tags.map((tag) => mapTag(tag, posts));
  },
  getComments: async () => {
    const comments = await request<ApiComment[]>("/comments");

    return comments.map(mapComment);
  },
  getFeed: async (): Promise<BlogFeedResponse> => {
    const [posts, categories, tags, comments] = await Promise.all([
      blogApi.getFeaturedPosts(),
      blogApi.getCategories(),
      blogApi.getTags(),
      blogApi.getComments(),
    ]);

    return { posts, categories, tags, comments };
  },
};
