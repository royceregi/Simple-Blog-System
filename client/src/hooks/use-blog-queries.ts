import { useQuery } from "@tanstack/react-query";

import { blogApi } from "@/services/blog-api";

export function useBlogFeed() {
  return useQuery({
    queryKey: ["blog-feed"],
    queryFn: blogApi.getFeed,
  });
}

export function useFeaturedPosts() {
  return useQuery({
    queryKey: ["featured-posts"],
    queryFn: blogApi.getFeaturedPosts,
  });
}

export function usePosts() {
  return useQuery({
    queryKey: ["posts"],
    queryFn: blogApi.getPosts,
  });
}

export function useAdminPosts() {
  return useQuery({
    queryKey: ["admin-posts"],
    queryFn: blogApi.getPostRecords,
  });
}

export function usePost(postId: number | string) {
  return useQuery({
    queryKey: ["post", postId],
    queryFn: () => blogApi.getPost(postId),
    enabled: postId !== "" && postId !== null && postId !== undefined,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: blogApi.getCategories,
  });
}

export function useTags() {
  return useQuery({
    queryKey: ["tags"],
    queryFn: blogApi.getTags,
  });
}

export function useComments() {
  return useQuery({
    queryKey: ["comments"],
    queryFn: blogApi.getComments,
  });
}
