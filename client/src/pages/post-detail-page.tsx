import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Link2,
  MessageSquare,
  Send,
  ThumbsUp,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PostListCard } from "@/components/post-list-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import {
  usePostComments,
  usePosts,
  usePublicPost,
} from "@/hooks/use-blog-queries";
import { appEnv } from "@/lib/env";

function formatPublishedDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function PostDetailPage() {
  const { postId = "" } = useParams();
  const { isAuthenticated } = useAuth();
  const {
    data: post,
    isLoading: isPostLoading,
    isError: isPostError,
  } = usePublicPost(postId);
  const { data: comments = [], isLoading: isCommentsLoading } =
    usePostComments(postId);
  const { data: allPosts = [] } = usePosts();

  const relatedPosts = allPosts
    .filter((item) => item.id !== post?.id && item.category === post?.category)
    .slice(0, 3);

  const handleShare = async () => {
    const shareData = {
      title: post?.title ?? appEnv.appName,
      url: window.location.href,
    };

    if (navigator.share) {
      await navigator.share(shareData);
      return;
    }

    await navigator.clipboard.writeText(window.location.href);
  };

  if (isPostLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-8">
        <Skeleton className="h-9 w-32 rounded-full" />
        <Skeleton className="aspect-[21/9] w-full rounded-3xl" />
        <Skeleton className="h-40 w-full rounded-3xl" />
      </div>
    );
  }

  if (isPostError || !post) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link to="/posts">
            <ArrowLeft className="h-4 w-4" />
            Back to posts
          </Link>
        </Button>
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-3xl">Post not found</CardTitle>
            <CardDescription>
              This story may be unpublished or no longer available.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link to="/posts">
            <ArrowLeft className="h-4 w-4" />
            Back to posts
          </Link>
        </Button>
        <Button variant="outline" size="sm" className="gap-2" onClick={handleShare}>
          <Link2 className="h-4 w-4" />
          Share link
        </Button>
      </div>

      <article className="space-y-8">
        <Card className="overflow-hidden border-border/70 bg-card/90 shadow-soft">
          <div className="aspect-[21/9] w-full bg-muted/40">
            {post.featuredImageUrl ? (
              <img
                src={post.featuredImageUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-end bg-gradient-to-br from-primary/25 via-muted/20 to-background p-6 sm:p-8">
                <Badge variant="soft">{post.category}</Badge>
              </div>
            )}
          </div>

          <CardHeader className="space-y-5 p-6 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center gap-2">
              {post.featuredImageUrl ? (
                <Badge variant="soft">{post.category}</Badge>
              ) : null}
              {post.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>

            <CardTitle className="text-3xl leading-tight sm:text-4xl lg:text-5xl">
              {post.title}
            </CardTitle>

            <CardDescription className="max-w-none text-base leading-7 text-muted-foreground sm:text-lg">
              {post.excerpt}
            </CardDescription>

            <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border/70 pt-5 text-sm text-muted-foreground">
              <span>{post.author}</span>
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                {formatPublishedDate(post.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock3 className="h-4 w-4" />
                {post.readTime}
              </span>
              <span className="inline-flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                {post.commentCount} comments
              </span>
              <span className="inline-flex items-center gap-2">
                <ThumbsUp className="h-4 w-4" />
                {post.likeCount} likes
              </span>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 px-6 pb-8 sm:px-8 sm:pb-10 lg:px-10 lg:pb-12">
            <div className="space-y-6 whitespace-pre-wrap text-base leading-8 text-foreground/90 sm:text-lg sm:leading-9">
              {post.content}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Comments</CardTitle>
            <CardDescription>
              Join the discussion below this article.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isCommentsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full rounded-2xl" />
                <Skeleton className="h-14 w-full rounded-2xl" />
              </div>
            ) : comments.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
                No comments yet. Be the first to leave a response.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="rounded-3xl border border-border bg-muted/30 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium text-foreground">
                        {comment.author}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {comment.body}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {isAuthenticated ? (
              <form className="space-y-3 rounded-3xl border border-border bg-background p-4 sm:p-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Leave a comment</label>
                  <Input placeholder="Write a thoughtful response" />
                </div>
                <Button className="gap-2" type="button">
                  <Send className="h-4 w-4" />
                  Submit comment
                </Button>
              </form>
            ) : (
              <div className="rounded-3xl border border-border bg-muted/20 p-5 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">Want to comment?</p>
                <p className="mt-1">
                  Sign in to join the conversation.{" "}
                  <Link to="/login" className="text-primary underline-offset-4 hover:underline">
                    Sign in
                  </Link>
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {relatedPosts.length > 0 ? (
          <section className="space-y-4">
            <div>
              <h2 className="font-display text-3xl">More in {post.category}</h2>
              <p className="text-sm text-muted-foreground">
                Related stories from the same topic.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {relatedPosts.map((item) => (
                <PostListCard key={item.id} post={item} />
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </div>
  );
}
