import {
  CalendarDays,
  Clock3,
  MessageSquare,
  Send,
  ThumbsUp,
} from "lucide-react";
import { useParams } from "react-router-dom";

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
import { useComments, usePost } from "@/hooks/use-blog-queries";

const fallbackPost = {
  id: 1,
  title: "Designing a calm reading page for a blog system.",
  excerpt:
    "This detail screen lays out article metadata, reading time, and supporting content blocks before real API data is connected.",
  author: "Royce Abiel",
  category: "Design system",
  tags: ["Tailwind", "React", "Layouts"],
  publishedAt: "Apr 13, 2026",
  readTime: "6 min",
  content:
    "The next phase will load real article body content from Laravel and render markdown or rich text safely. For now, the reader shell is ready for structured long-form content, side metadata, related stories, and comments.",
  commentCount: 0,
  likeCount: 0,
};

const relatedPosts = [
  "How the dashboard shell is separated from the public site",
  "The first data layer for blog content and metadata",
  "Why the visual system was implemented before content screens",
];

export function PostDetailPage() {
  const { postId } = useParams();
  const resolvedPostId = Number(postId ?? 1) || 1;
  const { data: post, isLoading: isPostLoading } = usePost(resolvedPostId);
  const { data: comments = [], isLoading: isCommentsLoading } = useComments();
  const activePost = post ?? fallbackPost;
  const postComments = comments.slice(0, 3);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
      <article className="space-y-6">
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader className="space-y-4 p-8 md:p-10">
            {isPostLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-6 w-28 rounded-full" />
                <Skeleton className="h-16 w-full rounded-3xl" />
                <Skeleton className="h-8 w-4/5 rounded-2xl" />
              </div>
            ) : (
              <>
                <Badge variant="soft" className="w-fit">
                  Featured post
                </Badge>
                <CardTitle className="text-4xl leading-tight md:text-6xl">
                  {activePost.title}
                </CardTitle>
                <CardDescription className="max-w-3xl text-base leading-7 text-muted-foreground md:text-lg">
                  {activePost.excerpt}
                </CardDescription>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays className="h-4 w-4" />
                    {activePost.publishedAt}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Clock3 className="h-4 w-4" />
                    {activePost.readTime}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    {activePost.commentCount} comments
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <ThumbsUp className="h-4 w-4" />
                    {activePost.likeCount} likes
                  </span>
                </div>
              </>
            )}
          </CardHeader>
          <CardContent className="space-y-5 px-8 pb-8 md:px-10">
            {isPostLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-6 w-full rounded-2xl" />
                <Skeleton className="h-6 w-5/6 rounded-2xl" />
                <Skeleton className="h-28 w-full rounded-3xl" />
              </div>
            ) : (
              <>
                <p className="leading-8 text-muted-foreground">
                  {activePost.content}
                </p>
                <div className="rounded-3xl border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
                  Supporting media, callouts, and inline code blocks can be
                  introduced here once the CMS data is available.
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">More from this topic</CardTitle>
            <CardDescription>
              Related content and follow-up reads will be rendered from the API
              later.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {relatedPosts.map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-border bg-muted/40 px-4 py-4 text-sm"
              >
                {item}
              </div>
            ))}
          </CardContent>
        </Card>
      </article>

      <aside className="space-y-4">
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Metadata</CardTitle>
            <CardDescription>
              Compact post information lives here beside the article.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Author: {activePost.author}</p>
            <p>Category: {activePost.category}</p>
            <p>Tags: {activePost.tags.join(", ") || "No tags"}</p>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button variant="default">Bookmark post</Button>
            <Button variant="outline">Share link</Button>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Comments</CardTitle>
            <CardDescription>
              A comment feed and form are ready for live Laravel data.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isCommentsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full rounded-2xl" />
                <Skeleton className="h-14 w-full rounded-2xl" />
              </div>
            ) : postComments.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
                No comments yet. Be the first to leave a response.
              </div>
            ) : (
              postComments.map((comment) => (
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
              ))
            )}

            <form className="space-y-3 rounded-3xl border border-border bg-background p-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Leave a comment</label>
                <Input placeholder="Write a thoughtful response" />
              </div>
              <Button className="gap-2" type="button">
                <Send className="h-4 w-4" />
                Submit comment
              </Button>
            </form>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
