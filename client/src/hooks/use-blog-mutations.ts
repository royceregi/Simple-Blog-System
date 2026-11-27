import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  blogApi,
  type CreateCommentInput,
  type CreateLikeInput,
  type CreatePostInput,
  type UpdatePostInput,
} from '@/services/blog-api';

function invalidatePostQueries(queryClient: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['admin-posts'] }),
    queryClient.invalidateQueries({ queryKey: ['my-posts'] }),
    queryClient.invalidateQueries({ queryKey: ['public'] }),
    queryClient.invalidateQueries({ queryKey: ['posts'] }),
    queryClient.invalidateQueries({ queryKey: ['featured-posts'] }),
    queryClient.invalidateQueries({ queryKey: ['blog-feed'] }),
  ]);
}

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreatePostInput) => blogApi.createPost(input),
    onSuccess: async () => {
      await invalidatePostQueries(queryClient);
    },
  });
}

export function useUpdatePost(postId: number | string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdatePostInput) => blogApi.updatePost(postId, input),
    onSuccess: async () => {
      await Promise.all([
        invalidatePostQueries(queryClient),
        queryClient.invalidateQueries({ queryKey: ['post', postId] }),
      ]);
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: number | string) => blogApi.deletePost(postId),
    onSuccess: async () => {
      await invalidatePostQueries(queryClient);
    },
  });
}

export function useSetPostStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      postId,
      status,
    }: {
      postId: number | string;
      status: 'draft' | 'published';
    }) => blogApi.updatePost(postId, { status }),
    onSuccess: async (_data, variables) => {
      await Promise.all([
        invalidatePostQueries(queryClient),
        queryClient.invalidateQueries({
          queryKey: ['post', variables.postId],
        }),
        queryClient.invalidateQueries({
          queryKey: ['public', 'post', String(variables.postId)],
        }),
      ]);
    },
  });
}

export function useCreateComment(postId?: number | string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCommentInput) => blogApi.createComment(input),
    onSuccess: async () => {
      await Promise.all([
        invalidatePostQueries(queryClient),
        postId !== undefined
          ? queryClient.invalidateQueries({
              queryKey: ['public', 'post', postId, 'comments'],
            })
          : Promise.resolve(),
      ]);
    },
  });
}

export function useCreateLike(postId?: number | string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateLikeInput) => blogApi.createLike(input),
    onSuccess: async () => {
      await Promise.all([
        invalidatePostQueries(queryClient),
        postId !== undefined
          ? queryClient.invalidateQueries({
              queryKey: ['public', 'post', postId],
            })
          : Promise.resolve(),
      ]);
    },
  });
}

export function useDeleteLike(postId?: number | string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (likeId: number | string) => blogApi.deleteLike(likeId),
    onSuccess: async () => {
      await Promise.all([
        invalidatePostQueries(queryClient),
        postId !== undefined
          ? queryClient.invalidateQueries({
              queryKey: ['public', 'post', postId],
            })
          : Promise.resolve(),
      ]);
    },
  });
}
