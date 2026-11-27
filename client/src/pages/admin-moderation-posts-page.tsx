import {
  ArrowRight,
  EyeOff,
  Filter,
  Search,
  Shield,
  Trash2,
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
import { useAdminPosts } from '@/hooks/use-blog-queries';
import { getApiErrorMessage } from '@/services/http';

type PostStatus = 'Published' | 'Draft';

interface ModerationRow {
  id: number;
  userId: number;
  title: string;
  author: string;
  category: string;
  status: PostStatus;
  updatedAt: string;
  comments: number;
  likes: number;
}

const statusFilters: Array<'All' | PostStatus> = ['All', 'Published', 'Draft'];

export function AdminModerationPostsPage() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [activeStatus, setActiveStatus] =
    useState<(typeof statusFilters)[number]>('All');
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<
    | { type: 'delete'; post: ModerationRow }
    | { type: 'unpublish'; post: ModerationRow }
    | null
  >(null);

  const { data: posts = [], isLoading, error } = useAdminPosts();
  const deletePost = useDeletePost();
  const setPostStatus = useSetPostStatus();

  const visiblePosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return posts
      .filter(
        (post) =>
          post.status === 'published' ||
          (user !== null && post.user_id === user.id)
      )
      .map<ModerationRow>((post) => ({
        id: post.id,
        userId: post.user_id,
        title: post.title,
        author: post.user?.name ?? `User ${post.user_id}`,
        category: post.category?.name ?? `Category ${post.category_id}`,
        status: post.status === 'published' ? 'Published' : 'Draft',
        updatedAt: post.updated_at
          ? new Date(post.updated_at).toLocaleDateString()
          : 'Unknown',
        comments: post.comments?.length ?? 0,
        likes: post.likes?.length ?? 0,
      }))
      .filter((post) => {
        const matchesQuery =
          normalizedQuery.length === 0 ||
          `${post.title} ${post.author} ${post.category}`
            .toLowerCase()
            .includes(normalizedQuery);
        const matchesStatus =
          activeStatus === 'All' || post.status === activeStatus;

        return matchesQuery && matchesStatus;
      });
  }, [activeStatus, posts, query, user]);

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
          status: 'draft',
        });
      }
      setPendingAction(null);
    } catch (err) {
      setActionError(
        getApiErrorMessage(
          err,
          pendingAction.type === 'delete'
            ? 'Unable to delete this post.'
            : 'Unable to unpublish this post.'
        )
      );
      setPendingAction(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader className="space-y-5 p-8 md:p-10">
            <Badge variant="soft" className="w-fit gap-2">
              <Shield className="h-3.5 w-3.5" />
              Platform moderation
            </Badge>
            <div className="space-y-4">
              <CardTitle className="max-w-3xl text-4xl leading-tight md:text-5xl">
                Moderate published articles.
              </CardTitle>
              <CardDescription className="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                Admins can temporarily unpublish or remove published posts.
                Other creators&apos; unpublished drafts remain private and
                cannot be viewed or published by admins.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg" variant="outline">
                <Link to="/dashboard/posts">
                  <ArrowRight className="h-4 w-4" />
                  My posts
                </Link>
              </Button>
            </div>
          </CardHeader>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardDescription>Visible posts</CardDescription>
            <CardTitle className="text-4xl">{visiblePosts.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Loaded from `GET /api/admin/posts` (published posts + your own
            drafts).
          </CardContent>
        </Card>
      </section>

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-11"
              placeholder="Search title, author, or category"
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
          <CardContent className="space-y-2 p-6 text-sm text-destructive">
            {error ? (
              <p>
                Failed to load moderation posts.{' '}
                {error instanceof Error
                  ? error.message
                  : 'Check the API connection.'}
              </p>
            ) : null}
            {actionError ? <p>{actionError}</p> : null}
          </CardContent>
        </Card>
      ) : null}

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="text-2xl">Moderation queue</CardTitle>
          <CardDescription>
            Temporarily unpublish or delete published articles from any creator.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="rounded-[12px] border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              Loading platform posts...
            </div>
          ) : null}
          <div className="overflow-x-auto rounded-[12px] border border-border bg-background">
            <table className="min-w-full divide-y divide-border text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Post</th>
                  <th className="px-4 py-3 font-medium">Author</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Status</th>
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
                      <p className="font-medium text-foreground">
                        {post.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Updated {post.updatedAt}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {post.author}
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {post.category}
                    </td>
                    <td className="px-4 py-4">
                      <Badge
                        variant={
                          post.status === 'Published' ? 'published' : 'draft'
                        }
                      >
                        {post.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {post.comments} comments · {post.likes} likes
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link to={`/posts/${post.id}`}>View</Link>
                        </Button>
                        {post.status === 'Published' ? (
                          <Button
                            variant="soft"
                            size="sm"
                            disabled={setPostStatus.isPending}
                            onClick={() =>
                              setPendingAction({ type: 'unpublish', post })
                            }
                          >
                            <EyeOff className="h-4 w-4" />
                            Temp Unpublish
                          </Button>
                        ) : null}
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
              No posts match the current search or status filter.
            </div>
          ) : null}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={
          pendingAction?.type === 'delete'
            ? 'Delete article?'
            : 'Temporarily unpublish article?'
        }
        description={
          pendingAction?.type === 'delete'
            ? `Delete "${pendingAction.post.title}" for all readers? Related comments and likes will be removed.`
            : `Temporarily unpublish "${pendingAction?.post.title ?? ''}"? It will be moved back to draft for its author, and admins will not be able to re-publish it.`
        }
        confirmLabel={
          pendingAction?.type === 'delete' ? 'Delete' : 'Temp Unpublish'
        }
        destructive={pendingAction?.type === 'delete'}
        isPending={deletePost.isPending || setPostStatus.isPending}
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
