import {
  ArrowRight,
  Filter,
  MoreHorizontal,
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
import { Input } from '@/components/ui/input';
import { useDeletePost } from '@/hooks/use-blog-mutations';
import { useAdminPosts } from '@/hooks/use-blog-queries';

type PostStatus = 'Published' | 'Draft';

interface ModerationRow {
  id: number;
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
  const [query, setQuery] = useState('');
  const [activeStatus, setActiveStatus] =
    useState<(typeof statusFilters)[number]>('All');
  const { data: posts = [], isLoading, error } = useAdminPosts();
  const deletePost = useDeletePost();

  const visiblePosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return posts
      .map<ModerationRow>((post) => ({
        id: post.id,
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
  }, [activeStatus, posts, query]);

  const handleDelete = async (postId: number) => {
    const shouldDelete = window.confirm(
      'Delete this post for all readers? Related comments and likes will be removed.'
    );

    if (!shouldDelete) {
      return;
    }

    await deletePost.mutateAsync(postId);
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
                Review every article across creators.
              </CardTitle>
              <CardDescription className="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                Admins can inspect drafts and published posts from any author
                and remove harmful content.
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
            <CardDescription>Total posts</CardDescription>
            <CardTitle className="text-4xl">{posts.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Loaded from `GET /api/admin/posts`.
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

      {error ? (
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardContent className="p-6 text-sm text-destructive">
            Failed to load moderation posts.{' '}
            {error instanceof Error
              ? error.message
              : 'Check the API connection.'}
          </CardContent>
        </Card>
      ) : null}

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="text-2xl">All posts</CardTitle>
          <CardDescription>
            Delete abusive or policy-violating articles from any creator.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              Loading platform posts...
            </div>
          ) : null}
          <div className="overflow-x-auto rounded-3xl border border-border bg-background">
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
                          post.status === 'Published' ? 'success' : 'secondary'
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
                        <Button asChild variant="outline" size="sm">
                          <Link to={`/dashboard/posts/${post.id}/edit`}>
                            <MoreHorizontal className="h-4 w-4" />
                            Edit
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          disabled={deletePost.isPending}
                          onClick={() => handleDelete(post.id)}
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
            <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              No posts match the current filters.
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
