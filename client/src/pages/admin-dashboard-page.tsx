import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock3,
  Files,
  MessageSquareWarning,
} from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useAdminCategories,
  useAdminComments,
  useAdminLikes,
  useAdminTags,
} from "@/hooks/use-admin-resource-queries";
import { useAdminPosts } from "@/hooks/use-blog-queries";

function formatCount(value: number) {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(value);
}

export function AdminDashboardPage() {
  const { data: posts = [], isLoading: postsLoading } = useAdminPosts();
  const { data: categories = [], isLoading: categoriesLoading } =
    useAdminCategories();
  const { data: tags = [], isLoading: tagsLoading } = useAdminTags();
  const { data: comments = [], isLoading: commentsLoading } =
    useAdminComments();
  const { data: likes = [], isLoading: likesLoading } = useAdminLikes();

  const isLoading =
    postsLoading ||
    categoriesLoading ||
    tagsLoading ||
    commentsLoading ||
    likesLoading;

  const metrics = useMemo(
    () => [
      {
        label: "Published posts",
        value: formatCount(
          posts.filter((post) => post.status === "published").length,
        ),
        detail: `${formatCount(
          posts.filter((post) => post.status === "draft").length,
        )} drafts waiting`,
      },
      {
        label: "Open comments",
        value: formatCount(comments.length),
        detail: `${formatCount(
          comments.filter((comment) => comment.body.trim().length > 0).length,
        )} live records loaded`,
      },
      {
        label: "Categories",
        value: formatCount(categories.length),
        detail: `${formatCount(tags.length)} tags available`,
      },
      {
        label: "Likes tracked",
        value: formatCount(likes.length),
        detail: "Updated from the live API",
      },
    ],
    [categories.length, comments, likes.length, posts, tags.length],
  );

  const tasks = useMemo(() => {
    const items: string[] = [];

    if (posts.length === 0) {
      items.push("Create the first published post");
    } else if (posts.some((post) => post.status === "draft")) {
      items.push("Review draft posts and schedule publication");
    }

    if (comments.length === 0) {
      items.push("No comments yet, so moderation will appear here later");
    } else {
      items.push("Review incoming comments for moderation updates");
    }

    if (categories.length === 0 || tags.length === 0) {
      items.push("Complete taxonomy setup for categories and tags");
    }

    if (likes.length > 0) {
      items.push("Monitor engagement trends in the likes overview");
    }

    return items.slice(0, 3);
  }, [categories.length, comments.length, likes.length, posts, tags.length]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <Badge variant="soft" className="w-fit">
            Dashboard overview
          </Badge>
          <h2 className="font-display text-4xl leading-tight md:text-5xl">
            A calm control room for the blog system.
          </h2>
          <p className="max-w-2xl text-base leading-7 text-muted-foreground">
            This screen sets the admin pattern: metrics, recent activity, and
            clear entry points into content management.
          </p>
        </div>
        <Button asChild>
          <Link to="/admin/posts">
            Open posts manager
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
              Recent work queue
            </CardTitle>
            <CardDescription>
              Content tasks are grouped here before real data replaces them.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {isLoading ? (
              <div className="rounded-2xl border border-dashed border-border bg-muted/40 px-4 py-3">
                Loading live dashboard data...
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
              Operational notes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p className="inline-flex items-center gap-2">
              <Clock3 className="h-4 w-4" />
              Freshness: query hooks in phase 5
            </p>
            <p className="inline-flex items-center gap-2">
              <MessageSquareWarning className="h-4 w-4" />
              Moderation tools in phase 4
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
