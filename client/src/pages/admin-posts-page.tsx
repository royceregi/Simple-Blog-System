import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/use-auth';
import { useDeletePost, useSetPostStatus } from '@/hooks/use-blog-mutations';
import { useMyPosts } from '@/hooks/use-blog-queries';
import { getApiErrorMessage } from '@/services/http';

type PostStatus = 'Published' | 'Draft';

interface PostRow {
  id: number;
  title: string;
  category: string;
  status: PostStatus;
  updatedAt: string;
  readTime: string;
  comments: number;
  likes: number;
  featuredImageUrl?: string | null;
}

const statusFilters: Array<'All' | PostStatus> = ['All', 'Published', 'Draft'];

function statusBadgeVariant(status: PostStatus) {
  return status === 'Published' ? ('published' as const) : ('draft' as const);
}

export function AdminPostsPage() {
  const [query, setQuery] = useState('');
  const [activeStatus, setActiveStatus] =
    useState<(typeof statusFilters)[number]>('All');
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<
    | { type: 'delete'; post: PostRow }
    | { type: 'status'; post: PostRow; nextStatus: 'draft' | 'published' }
    | null
  >(null);
  const { user } = useAuth();
  const { data: rawPosts = [], isLoading, error } = useMyPosts();
  const posts = useMemo(
    () => (user ? rawPosts.filter((post) => post.user_id === user.id) : []),
    [rawPosts, user]
  );
  const deletePost = useDeletePost();
  const setPostStatus = useSetPostStatus();

  const visiblePosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return posts
      .map<PostRow>((post) => ({
        id: post.id,
        title: post.title,
        category: post.category?.name ?? `Category ${post.category_id}`,
        status: post.status === 'published' ? 'Published' : 'Draft',
        updatedAt:
          (post.updated_at ?? post.created_at)
            ? new Date(
                post.updated_at ?? post.created_at ?? ''
              ).toLocaleDateString()
            : 'Unknown',
        readTime: `${Math.max(1, post.read_time_minutes ?? 1)} min`,
        comments: post.comments?.length ?? 0,
        likes: post.likes?.length ?? 0,
        featuredImageUrl: post.featured_image_url,
      }))
      .filter((post) => {
        const matchesQuery =
          normalizedQuery.length === 0 ||
          `${post.title} ${post.category} ${post.status}`
            .toLowerCase()
            .includes(normalizedQuery);
        const matchesStatus =
          activeStatus === 'All' || post.status === activeStatus;

        return matchesQuery && matchesStatus;
      });
  }, [activeStatus, posts, query]);

  const publishedCount = posts.filter(
    (post) => post.status === 'published'
  ).length;
  const draftCount = posts.filter((post) => post.status === 'draft').length;

  const handleConfirmAction = async () => {
    if (!pendingAction) {
      return;
    }

    setActionError(null);
    try {
      if (pendingAction.type === 'delete') {
        await deletePost.mutateAsync(pendingAction.post.id);
      } else {
        await setPostStatus.mutateAsync({
          postId: pendingAction.post.id,
          status: pendingAction.nextStatus,
        });
      }
      setPendingAction(null);
    } catch (err) {
      setActionError(
        getApiErrorMessage(
          err,
          pendingAction.type === 'delete'
            ? 'Unable to delete this post.'
            : 'Unable to update publish status.'
        )
      );
      setPendingAction(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <Card className="overflow-hidden border-border/70 bg-card/90 shadow-soft">
          <CardHeader className="space-y-5 p-8 md:p-10">
            <Badge
              variant="soft"
              className="w-fit gap-2 px-4 py-1.5 uppercase tracking-[0.22em]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Your articles
            </Badge>
            <div className="space-y-4">
              <CardTitle className="max-w-3xl text-4xl leading-tight md:text-5xl">
                Manage only the stories you write.
              </CardTitle>
              <CardDescription className="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                Drafts and published articles appear here for your account.
                Other creators&apos; work stays private to them.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg">
                <Link to="/dashboard/posts/new">
                  <Plus className="h-4 w-4" />
                  New article
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/dashboard">
                  <ArrowRight className="h-4 w-4" />
                  Back to overview
                </Link>
              </Button>
            </div>
          </CardHeader>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          {[
            {
              label: 'Published',
              value: publishedCount,
              detail: 'Live on the public feed',
            },
            {
              label: 'Drafts',
              value: draftCount,
              detail: 'Visible only to you',
            },
          ].map((metric) => (
            <Card
              key={metric.label}
              className="border-border/70 bg-card/90 shadow-soft"
            >
              <CardHeader className="space-y-2">
                <CardDescription>{metric.label}</CardDescription>
                <CardTitle className="text-4xl">{metric.value}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {metric.detail}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-11"
              placeholder="Search your titles or categories"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {statusFilters.map((filter) => (
              <Button
                key={filter}
                variant={filter === activeStatus ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveStatus(filter)}
              >
                <Filter className="h-4 w-4" />
                {filter}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {error || actionError ? (
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardContent className="space-y-3 p-6 text-sm text-destructive">
            {error ? (
              <p>
                Failed to load your posts.{' '}
                {error instanceof Error
                  ? error.message
                  : 'Check the API connection.'}
              </p>
            ) : null}
            {error instanceof Error &&
            'status' in error &&
            (error as { status?: number }).status === 401 ? (
              <p className="text-muted-foreground">
                Your session expired. Sign in again, then return to this page.
              </p>
            ) : null}
            {actionError ? <p>{actionError}</p> : null}
          </CardContent>
        </Card>
      ) : null}

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="text-2xl">My posts</CardTitle>
          <CardDescription>
            Edit, publish, or delete articles from your creator workspace.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="rounded-[12px] border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              Loading your posts...
            </div>
          ) : null}
          <div className="overflow-x-auto rounded-[12px] border border-border bg-background">
            <table className="min-w-full divide-y divide-border text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Post</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Updated</th>
                  <th className="px-4 py-3 font-medium">Engagement</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visiblePosts.map((post) => (
                  <tr
                    key={post.id}
                    className="align-top transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-4">
                      <div className="flex gap-3">
                        <div className="hidden h-14 w-20 shrink-0 overflow-hidden rounded-[8px] bg-muted sm:block">
                          {post.featuredImageUrl ? (
                            <img
                              src={post.featuredImageUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="space-y-1">
                          <p className="font-medium text-foreground">
                            {post.title}
                          </p>
                          <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock3 className="h-3 w-3" />
                            {post.readTime} read
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {post.category}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={statusBadgeVariant(post.status)}>
                        {post.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {post.updatedAt}
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      <p>
                        {post.comments} comments · {post.likes} likes
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link to={`/posts/${post.id}`}>View</Link>
                        </Button>
                        <Button asChild variant="outline" size="sm">
                          <Link to={`/dashboard/posts/${post.id}/edit`}>
                            <MoreHorizontal className="h-4 w-4" />
                            Edit
                          </Link>
                        </Button>
                        <Button
                          variant="soft"
                          size="sm"
                          disabled={setPostStatus.isPending}
                          onClick={() =>
                            setPendingAction({
                              type: 'status',
                              post,
                              nextStatus:
                                post.status === 'Published'
                                  ? 'draft'
                                  : 'published',
                            })
                          }
                        >
                          <Upload className="h-4 w-4" />
                          {post.status === 'Published'
                            ? 'Unpublish'
                            : 'Publish'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          disabled={deletePost.isPending}
                          onClick={() =>
                            setPendingAction({ type: 'delete', post })
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!isLoading && visiblePosts.length === 0 ? (
            <div className="rounded-[12px] border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              No posts match the current search or status filter.{' '}
              <Link
                to="/dashboard/posts/new"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Write your first article
              </Link>
              .
            </div>
          ) : null}
        </CardContent>
      </Card>

      <section className="grid gap-4 lg:grid-cols-[.9fr_1.1fr]">
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <CalendarDays className="h-5 w-5 text-primary" />
              Workspace tips
            </CardTitle>
            <CardDescription>
              Keep drafts private until you are ready to publish.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-3 rounded-[12px] border border-border bg-muted/40 px-4 py-3">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              Cover images and tags improve discovery on the public feed.
            </div>
            <div className="flex items-center gap-3 rounded-[12px] border border-border bg-muted/40 px-4 py-3">
              <Clock3 className="h-4 w-4 text-primary" />
              Read time is calculated automatically from your content.
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Ownership</CardTitle>
            <CardDescription>
              Cross-creator edits are blocked by the API with a 403 response.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>1. This list is loaded from `GET /api/me/posts`.</p>
            <p>
              2. New articles can be saved as drafts or published directly from
              the studio.
            </p>
            <p>
              3. Use Publish or Unpublish here anytime to change visibility.
            </p>
          </CardContent>
        </Card>
      </section>

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={
          pendingAction?.type === 'delete'
            ? 'Delete article?'
            : pendingAction?.nextStatus === 'published'
              ? 'Publish article?'
              : 'Move article to draft?'
        }
        description={
          pendingAction?.type === 'delete'
            ? `Delete "${pendingAction.post.title}"? This will permanently remove the article and its comments and likes.`
            : pendingAction?.nextStatus === 'published'
              ? `Publish "${pendingAction.post.title}" to the public feed?`
              : `Move "${pendingAction?.post.title ?? ''}" back to draft so only you and admins can view it?`
        }
        confirmLabel={
          pendingAction?.type === 'delete'
            ? 'Delete'
            : pendingAction?.nextStatus === 'published'
              ? 'Publish'
              : 'Move to draft'
        }
        destructive={pendingAction?.type === 'delete'}
        isPending={deletePost.isPending || setPostStatus.isPending}
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
