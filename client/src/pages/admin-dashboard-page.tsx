import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock3,
  Files,
  MessageSquareWarning,
} from 'lucide-react';
import { useMemo } from 'react';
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
import {
  useAdminCategories,
  useAdminComments,
  useAdminLikes,
  useAdminTags,
} from '@/hooks/use-admin-resource-queries';
import { useAuth } from '@/hooks/use-auth';
import { useMyPosts } from '@/hooks/use-blog-queries';
import { isAdmin } from '@/lib/roles';

function formatCount(value: number) {
  return new Intl.NumberFormat('en', { notation: 'compact' }).format(value);
}

export function AdminDashboardPage() {
  const { user } = useAuth();
  const admin = isAdmin(user?.role);
  const { data: posts = [], isLoading: postsLoading } = useMyPosts();
  const { data: categories = [], isLoading: categoriesLoading } =
    useAdminCategories(admin);
  const { data: tags = [], isLoading: tagsLoading } = useAdminTags(admin);
  const { data: comments = [], isLoading: commentsLoading } =
    useAdminComments(admin);
  const { data: likes = [], isLoading: likesLoading } = useAdminLikes(admin);

  const isLoading =
    postsLoading ||
    (admin &&
      (categoriesLoading || tagsLoading || commentsLoading || likesLoading));

  const metrics = useMemo(() => {
    const base = [
      {
        label: 'Your published',
        value: formatCount(
          posts.filter((post) => post.status === 'published').length
        ),
        detail: `${formatCount(
          posts.filter((post) => post.status === 'draft').length
        )} drafts waiting`,
      },
      {
        label: 'Your articles',
        value: formatCount(posts.length),
        detail: 'Owned by your account',
      },
    ];

    if (!admin) {
      return base;
    }

    return [
      ...base,
      {
        label: 'Categories',
        value: formatCount(categories.length),
        detail: `${formatCount(tags.length)} tags available`,
      },
      {
        label: 'Platform comments',
        value: formatCount(comments.length),
        detail: `${formatCount(likes.length)} likes tracked`,
      },
    ];
  }, [
    admin,
    categories.length,
    comments.length,
    likes.length,
    posts,
    tags.length,
  ]);

  const tasks = useMemo(() => {
    const items: string[] = [];

    if (posts.length === 0) {
      items.push('Write and publish your first article');
    } else if (posts.some((post) => post.status === 'draft')) {
      items.push('Review your drafts and publish when ready');
    } else {
      items.push('Keep writing — your published work is live');
    }

    if (admin) {
      if (categories.length === 0 || tags.length === 0) {
        items.push('Complete taxonomy setup for categories and tags');
      }
      if (comments.length > 0) {
        items.push('Review comments for moderation updates');
      }
    } else {
      items.push('Add a cover image and tags before publishing');
    }

    return items.slice(0, 3);
  }, [admin, categories.length, comments.length, posts, tags.length]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <Badge variant="soft" className="w-fit">
            Creator overview
          </Badge>
          <h2 className="font-display text-4xl leading-tight md:text-5xl">
            Your isolated workspace for writing and publishing.
          </h2>
          <p className="max-w-2xl text-base leading-7 text-muted-foreground">
            Track your drafts, publish when ready, and keep other creators&apos;
            work out of your queue.
          </p>
        </div>
        <Button asChild>
          <Link to="/dashboard/posts">
            Open my posts
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card
            key={metric.label}
            className="border-border/70 bg-card/90 shadow-soft"
          >
            <CardHeader>
              <CardDescription>{metric.label}</CardDescription>
              <CardTitle className="text-4xl">{metric.value}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {metric.detail}
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Files className="h-5 w-5 text-primary" />
              Next actions
            </CardTitle>
            <CardDescription>
              Suggestions based on your current library.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {isLoading ? (
              <div className="rounded-2xl border border-dashed border-border bg-muted/40 px-4 py-3">
                Loading workspace data...
              </div>
            ) : null}
            {tasks.map((task) => (
              <div
                key={task}
                className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3"
              >
                <CheckCircle2 className="h-4 w-4 text-primary" />
                {task}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <BarChart3 className="h-5 w-5 text-primary" />
              Workspace notes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p className="inline-flex items-center gap-2">
              <Clock3 className="h-4 w-4" />
              Post list is scoped to your account via `/api/me/posts`.
            </p>
            <p className="inline-flex items-center gap-2">
              <MessageSquareWarning className="h-4 w-4" />
              {admin
                ? 'Admin tools for taxonomy and moderation are in the sidebar.'
                : 'Taxonomy and moderation tools stay admin-only.'}
            </p>
            <Button asChild variant="outline" size="sm">
              <Link to="/dashboard/posts/new">Write an article</Link>
            </Button>
            {admin ? (
              <Button asChild variant="outline" size="sm">
                <Link to="/dashboard/moderation/posts">Moderate posts</Link>
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
