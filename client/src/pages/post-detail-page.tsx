import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  Copy,
  Heart,
  MessageSquare,
  Send,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

import { MarkdownBody } from '@/components/markdown-body';
import { PostListCard } from '@/components/post-list-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';
import {
  useCreateComment,
  useCreateLike,
  useDeleteLike,
} from '@/hooks/use-blog-mutations';
import {
  usePostComments,
  usePosts,
  usePublicPost,
} from '@/hooks/use-blog-queries';
import { type BlogPostDetail } from '@/services/blog-api';
import { getApiErrorMessage } from '@/services/http';
import { cn } from '@/lib/utils';

function formatPublishedDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatCommentTimestamp(value: string) {
  return new Date(value).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function PostDetailPage() {
  const { postId = '' } = useParams();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuth();
  const {
    data: post,
    isLoading: isPostLoading,
    isError: isPostError,
  } = usePublicPost(postId);
  const { data: allPosts = [] } = usePosts();
  const createComment = useCreateComment(postId);
  const createLike = useCreateLike(postId);
  const deleteLike = useDeleteLike(postId);

  const [commentsOpen, setCommentsOpen] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const { data: comments = [], isLoading: isCommentsLoading } = usePostComments(
    postId,
    Boolean(post) && commentsOpen
  );

  const relatedPosts = allPosts
    .filter((item) => item.id !== post?.id && item.category === post?.category)
    .slice(0, 3);

  const myLike = post?.likes.find((like) => like.userId === user?.id);
  const liked = Boolean(myLike);
  const likeCount = post?.likeCount ?? 0;
  const commentCount = Math.max(post?.commentCount ?? 0, comments.length);
  const isLiking = createLike.isPending || deleteLike.isPending;
  const isCommenting = createComment.isPending;

  const loginHref = `/login?next=${encodeURIComponent(`/posts/${postId}`)}`;

  const invalidatePostData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['public', 'post', postId] }),
      queryClient.invalidateQueries({
        queryKey: ['public', 'post', postId, 'comments'],
      }),
      queryClient.invalidateQueries({ queryKey: ['public', 'posts'] }),
      queryClient.invalidateQueries({ queryKey: ['public', 'featured-posts'] }),
      queryClient.invalidateQueries({ queryKey: ['public', 'blog-feed'] }),
    ]);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setActionError('Unable to copy link.');
    }
  };

  const handleToggleLike = async () => {
    if (!post || !isAuthenticated || !user) {
      return;
    }

    setActionError(null);

    const previous = queryClient.getQueryData<BlogPostDetail>([
      'public',
      'post',
      postId,
    ]);

    try {
      if (myLike) {
        queryClient.setQueryData<BlogPostDetail>(
          ['public', 'post', postId],
          (current) =>
            current
              ? {
                  ...current,
                  likeCount: Math.max(0, current.likeCount - 1),
                  likes: current.likes.filter((like) => like.id !== myLike.id),
                }
              : current
        );

        await deleteLike.mutateAsync(myLike.id);
      } else {
        const created = await createLike.mutateAsync({ post_id: post.id });

        queryClient.setQueryData<BlogPostDetail>(
          ['public', 'post', postId],
          (current) =>
            current
              ? {
                  ...current,
                  likeCount: current.likeCount + 1,
                  likes: [
                    ...current.likes,
                    { id: created.id, userId: created.user_id },
                  ],
                }
              : current
        );
      }

      await invalidatePostData();
    } catch (error) {
      if (previous) {
        queryClient.setQueryData(['public', 'post', postId], previous);
      }
      setActionError(getApiErrorMessage(error, 'Unable to update like.'));
    }
  };

  const handleSubmitComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!post || !isAuthenticated || !user) {
      return;
    }

    const content = commentText.trim();
    if (!content) {
      return;
    }

    setActionError(null);

    try {
      await createComment.mutateAsync({
        content,
        post_id: post.id,
      });
      setCommentText('');
      setCommentsOpen(true);
      queryClient.setQueryData<BlogPostDetail>(
        ['public', 'post', postId],
        (current) =>
          current
            ? { ...current, commentCount: current.commentCount + 1 }
            : current
      );
      await invalidatePostData();
    } catch (error) {
      setActionError(getApiErrorMessage(error, 'Unable to post comment.'));
    }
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
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={handleCopyLink}
          aria-label={linkCopied ? 'Link copied' : 'Copy link'}
        >
          {linkCopied ? (
            <Check className="h-4 w-4" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          {linkCopied ? 'Link copied' : 'Copy link'}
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
              {post.userId ? (
                <Link
                  to={`/users/${post.userId}`}
                  className="transition-colors hover:text-foreground"
                >
                  {post.author}
                </Link>
              ) : (
                <span>{post.author}</span>
              )}
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                {formatPublishedDate(post.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock3 className="h-4 w-4" />
                {post.readTime}
              </span>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 px-6 pb-8 sm:px-8 sm:pb-10 lg:px-10 lg:pb-12">
            <MarkdownBody
              content={post.content}
              className="text-base sm:text-lg sm:leading-9"
            />

            <div className="space-y-4 border-t border-border/70 pt-6">
              <div className="flex flex-wrap items-center gap-2">
                {isAuthenticated ? (
                  <Button
                    type="button"
                    variant={liked ? 'soft' : 'outline'}
                    size="sm"
                    className="gap-2"
                    disabled={isLiking}
                    onClick={handleToggleLike}
                    aria-pressed={liked}
                    aria-label={liked ? 'Unlike post' : 'Like post'}
                  >
                    <Heart
                      className={cn(
                        'h-4 w-4',
                        liked && 'fill-current text-primary'
                      )}
                    />
                    <span>{likeCount}</span>
                  </Button>
                ) : (
                  <Button asChild variant="outline" size="sm" className="gap-2">
                    <Link to={loginHref} aria-label="Sign in to like this post">
                      <Heart className="h-4 w-4" />
                      <span>{likeCount}</span>
                    </Link>
                  </Button>
                )}

                <Button
                  type="button"
                  variant={commentsOpen ? 'soft' : 'outline'}
                  size="sm"
                  className="gap-2"
                  onClick={() => setCommentsOpen((open) => !open)}
                  aria-expanded={commentsOpen}
                  aria-label={commentsOpen ? 'Hide comments' : 'Show comments'}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>{commentCount}</span>
                </Button>
              </div>

              {actionError ? (
                <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {actionError}
                </div>
              ) : null}

              {commentsOpen ? (
                <div className="space-y-4 rounded-3xl border border-border/70 bg-muted/20 p-4 sm:p-5">
                  {isCommentsLoading ? (
                    <div className="space-y-3">
                      <Skeleton className="h-14 w-full rounded-2xl" />
                      <Skeleton className="h-14 w-full rounded-2xl" />
                    </div>
                  ) : comments.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No comments yet. Be the first to leave a response.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {comments.map((comment) => (
                        <div
                          key={comment.id}
                          className="rounded-2xl border border-border/70 bg-background/80 p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="font-medium text-foreground">
                              {comment.author}
                            </p>
                            <time
                              dateTime={comment.createdAt}
                              className="text-xs text-muted-foreground"
                            >
                              {formatCommentTimestamp(comment.createdAt)}
                            </time>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            {comment.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {isAuthenticated ? (
                    <form
                      className="flex items-center gap-2"
                      onSubmit={handleSubmitComment}
                    >
                      <Input
                        value={commentText}
                        onChange={(event) => setCommentText(event.target.value)}
                        placeholder="Write a comment..."
                        aria-label="Comment"
                        disabled={isCommenting}
                      />
                      <Button
                        type="submit"
                        size="icon"
                        disabled={isCommenting || !commentText.trim()}
                        aria-label="Submit comment"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </form>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      <Link
                        to={loginHref}
                        className="text-primary underline-offset-4 hover:underline"
                      >
                        Sign in
                      </Link>{' '}
                      to leave a comment or like this article.
                    </p>
                  )}
                </div>
              ) : null}
            </div>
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
