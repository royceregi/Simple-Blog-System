import { useMemo } from "react";
import { useParams } from "react-router-dom";

import { PostListCard } from "@/components/post-list-card";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories, usePosts, useTags } from "@/hooks/use-blog-queries";

interface ArchivePageProps {
  kind: "category" | "tag";
  title: string;
  description: string;
}

export function ArchivePage({ kind, title, description }: ArchivePageProps) {
  const { categoryId, tagId } = useParams();
  const { data: categories = [], isLoading: loadingCategories } =
    useCategories();
  const { data: tags = [], isLoading: loadingTags } = useTags();
  const { data: posts = [], isLoading: loadingPosts, isError } = usePosts();

  const activeArchive = useMemo(() => {
    if (kind === "category") {
      return categories.find((item) => String(item.id) === categoryId);
    }

    return tags.find((item) => String(item.id) === tagId);
  }, [categoryId, categories, kind, tagId, tags]);

  const archivePosts = useMemo(() => {
    if (kind === "category") {
      return posts.filter((post) => post.category === activeArchive?.name);
    }

    return posts.filter((post) =>
      activeArchive ? post.tags.includes(activeArchive.name) : false,
    );
  }, [activeArchive, kind, posts]);

  const archiveLabel = activeArchive?.name ?? title;
  const archiveDescription = activeArchive?.description ?? description;

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Badge variant="soft" className="w-fit">
          {kind === "category" ? "Category archive" : "Tag archive"}
        </Badge>
        <h1 className="font-display text-4xl leading-tight md:text-5xl">
          {archiveLabel}
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted-foreground">
          {archiveDescription}
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        {loadingCategories || loadingTags || loadingPosts ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Card
              key={index}
              className="border-border/70 bg-card/90 shadow-soft"
            >
              <CardHeader className="space-y-3">
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-8 w-4/5 rounded-2xl" />
                <Skeleton className="h-16 w-full rounded-2xl" />
              </CardHeader>
            </Card>
          ))
        ) : isError ? (
          <Card className="border-border/70 bg-card/90 shadow-soft md:col-span-3">
            <CardHeader>
              <CardTitle className="text-2xl">Unable to load archive</CardTitle>
              <CardDescription>
                Published posts could not be loaded from the API.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : archivePosts.length === 0 ? (
          <Card className="border-border/70 bg-card/90 shadow-soft md:col-span-3">
            <CardHeader>
              <CardTitle className="text-2xl">
                No posts in this archive
              </CardTitle>
              <CardDescription>
                When this category or tag gains posts, they will appear here
                automatically.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          archivePosts.map((post) => (
            <PostListCard key={post.id} post={post} />
          ))
        )}
      </section>
    </div>
  );
}
