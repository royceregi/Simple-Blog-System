import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  blogApi,
  type CreatePostInput,
  type UpdatePostInput,
} from "@/services/blog-api";

function invalidatePostQueries(queryClient: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ["admin-posts"] }),
    queryClient.invalidateQueries({ queryKey: ["posts"] }),
    queryClient.invalidateQueries({ queryKey: ["featured-posts"] }),
    queryClient.invalidateQueries({ queryKey: ["blog-feed"] }),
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
        queryClient.invalidateQueries({ queryKey: ["post", postId] }),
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
