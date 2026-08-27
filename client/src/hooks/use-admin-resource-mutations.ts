import { useMutation, useQueryClient } from '@tanstack/react-query';

import { blogApi } from '@/services/blog-api';

type ResourceKind = 'categories' | 'tags' | 'comments' | 'likes';

function invalidateResourceQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  kind: ResourceKind
) {
  const resourceQueries = {
    categories: ['admin-categories', 'categories', 'blog-feed'],
    tags: ['admin-tags', 'tags', 'blog-feed'],
    comments: ['admin-comments', 'comments', 'blog-feed'],
    likes: ['admin-likes', 'likes', 'posts', 'featured-posts', 'blog-feed'],
  } as const;

  return Promise.all(
    resourceQueries[kind].map((queryKey) =>
      queryClient.invalidateQueries({ queryKey: [queryKey] })
    )
  );
}

function invalidateRecordQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  kind: ResourceKind,
  recordId: number | string
) {
  return queryClient.invalidateQueries({
    queryKey:
      kind === 'categories'
        ? ['admin-category', recordId]
        : kind === 'tags'
          ? ['admin-tag', recordId]
          : kind === 'comments'
            ? ['admin-comment', recordId]
            : ['admin-like', recordId],
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { name: string }) => blogApi.createCategory(input),
    onSuccess: async () => invalidateResourceQueries(queryClient, 'categories'),
  });
}

export function useUpdateCategory(categoryId: number | string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { name: string }) =>
      blogApi.updateCategory(categoryId, input),
    onSuccess: async () => {
      await Promise.all([
        invalidateResourceQueries(queryClient, 'categories'),
        invalidateRecordQueries(queryClient, 'categories', categoryId),
      ]);
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (categoryId: number | string) =>
      blogApi.deleteCategory(categoryId),
    onSuccess: async () => invalidateResourceQueries(queryClient, 'categories'),
  });
}

export function useCreateTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { name: string }) => blogApi.createTag(input),
    onSuccess: async () => invalidateResourceQueries(queryClient, 'tags'),
  });
}

export function useUpdateTag(tagId: number | string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { name: string }) => blogApi.updateTag(tagId, input),
    onSuccess: async () => {
      await Promise.all([
        invalidateResourceQueries(queryClient, 'tags'),
        invalidateRecordQueries(queryClient, 'tags', tagId),
      ]);
    },
  });
}

export function useDeleteTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tagId: number | string) => blogApi.deleteTag(tagId),
    onSuccess: async () => invalidateResourceQueries(queryClient, 'tags'),
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      content: string;
      user_id: number;
      post_id: number;
    }) => blogApi.createComment(input),
    onSuccess: async () => invalidateResourceQueries(queryClient, 'comments'),
  });
}

export function useUpdateComment(commentId: number | string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { content: string }) =>
      blogApi.updateComment(commentId, input),
    onSuccess: async () => {
      await Promise.all([
        invalidateResourceQueries(queryClient, 'comments'),
        invalidateRecordQueries(queryClient, 'comments', commentId),
      ]);
    },
  });
}

export function useDeleteComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: number | string) =>
      blogApi.deleteAdminComment(commentId),
    onSuccess: async () => {
      await Promise.all([
        invalidateResourceQueries(queryClient, 'comments'),
        queryClient.invalidateQueries({ queryKey: ['public'] }),
      ]);
    },
  });
}

export function useRestrictUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      isRestricted,
    }: {
      userId: number | string;
      isRestricted: boolean;
    }) => blogApi.restrictAdminUser(userId, isRestricted),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });
}

export function useCreateLike() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { user_id: number; post_id: number }) =>
      blogApi.createLike(input),
    onSuccess: async () => invalidateResourceQueries(queryClient, 'likes'),
  });
}

export function useUpdateLike(likeId: number | string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { user_id: number; post_id: number }) =>
      blogApi.updateLike(likeId, input),
    onSuccess: async () => {
      await Promise.all([
        invalidateResourceQueries(queryClient, 'likes'),
        invalidateRecordQueries(queryClient, 'likes', likeId),
      ]);
    },
  });
}

export function useDeleteLike() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (likeId: number | string) => blogApi.deleteLike(likeId),
    onSuccess: async () => invalidateResourceQueries(queryClient, 'likes'),
  });
}
