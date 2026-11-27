import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/hooks/use-auth';
import { ApiError } from '@/services/http';
import { blogApi } from '@/services/blog-api';

export function useBlogFeed() {
  return useQuery({
    queryKey: ['public', 'blog-feed'],
    queryFn: blogApi.getPublicFeed,
  });
}

export function useFeaturedPosts() {
  return useQuery({
    queryKey: ['public', 'featured-posts'],
    queryFn: blogApi.getFeaturedPosts,
  });
}

export function usePosts() {
  return useQuery({
    queryKey: ['public', 'posts'],
    queryFn: blogApi.getPublicPosts,
  });
}

export function useAdminPosts(enabled = true) {
  return useQuery({
    queryKey: ['admin-posts'],
    queryFn: blogApi.getAdminPostRecords,
    enabled,
  });
}

export function useMyPosts() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['my-posts', user?.id ?? null],
    queryFn: blogApi.getMyPostRecords,
    enabled: Boolean(user?.id),
  });
}

export function usePublicPost(postId: number | string) {
  return useQuery({
    queryKey: ['public', 'post', postId],
    queryFn: () => blogApi.getPublicPost(postId),
    enabled: postId !== '' && postId !== null && postId !== undefined,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 404) {
        return false;
      }

      return failureCount < 1;
    },
  });
}

export function usePublicUser(userId: number | string) {
  return useQuery({
    queryKey: ['public', 'user', userId],
    queryFn: () => blogApi.getPublicUser(userId),
    enabled: userId !== '' && userId !== null && userId !== undefined,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 404) {
        return false;
      }

      return failureCount < 1;
    },
  });
}

export function usePost(postId: number | string) {
  return useQuery({
    queryKey: ['post', postId],
    queryFn: () => blogApi.getPost(postId),
    enabled: postId !== '' && postId !== null && postId !== undefined,
    retry: (failureCount, error) => {
      if (
        error instanceof ApiError &&
        (error.status === 403 || error.status === 404)
      ) {
        return false;
      }

      return failureCount < 1;
    },
  });
}

export function usePostComments(postId: number | string, enabled = true) {
  return useQuery({
    queryKey: ['public', 'post', postId, 'comments'],
    queryFn: () => blogApi.getPostComments(postId),
    enabled:
      enabled && postId !== '' && postId !== null && postId !== undefined,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['public', 'categories'],
    queryFn: blogApi.getPublicCategories,
  });
}

export function useTags() {
  return useQuery({
    queryKey: ['public', 'tags'],
    queryFn: blogApi.getPublicTags,
  });
}

export function useComments() {
  return useQuery({
    queryKey: ['comments'],
    queryFn: blogApi.getComments,
    enabled: false,
  });
}
