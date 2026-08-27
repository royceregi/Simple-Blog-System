import { useQuery } from '@tanstack/react-query';

import { blogApi } from '@/services/blog-api';

export function useAdminCategories(enabled = true) {
  return useQuery({
    queryKey: ['admin-categories'],
    queryFn: blogApi.getCategories,
    enabled,
  });
}

export function useAdminCategoryRecord(categoryId: number | string) {
  return useQuery({
    queryKey: ['admin-category', categoryId],
    queryFn: () => blogApi.getCategoryRecord(categoryId),
    enabled:
      categoryId !== '' && categoryId !== null && categoryId !== undefined,
  });
}

export function useAdminTags(enabled = true) {
  return useQuery({
    queryKey: ['admin-tags'],
    queryFn: blogApi.getTags,
    enabled,
  });
}

export function useAdminTagRecord(tagId: number | string) {
  return useQuery({
    queryKey: ['admin-tag', tagId],
    queryFn: () => blogApi.getTagRecord(tagId),
    enabled: tagId !== '' && tagId !== null && tagId !== undefined,
  });
}

export function useAdminComments(enabled = true) {
  return useQuery({
    queryKey: ['admin-comments'],
    queryFn: blogApi.getAdminCommentRecords,
    enabled,
  });
}

export function useAdminUsers(enabled = true) {
  return useQuery({
    queryKey: ['admin-users'],
    queryFn: blogApi.getAdminUsers,
    enabled,
  });
}

export function useAdminCommentRecord(commentId: number | string) {
  return useQuery({
    queryKey: ['admin-comment', commentId],
    queryFn: () => blogApi.getCommentRecord(commentId),
    enabled: commentId !== '' && commentId !== null && commentId !== undefined,
  });
}

export function useAdminLikes(enabled = true) {
  return useQuery({
    queryKey: ['admin-likes'],
    queryFn: blogApi.getLikes,
    enabled,
  });
}

export function useAdminLikeRecord(likeId: number | string) {
  return useQuery({
    queryKey: ['admin-like', likeId],
    queryFn: () => blogApi.getLikeRecord(likeId),
    enabled: likeId !== '' && likeId !== null && likeId !== undefined,
  });
}
