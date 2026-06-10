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
} from "lucide-react";
import { useMemo, useState } from "react";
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
import { Input } from "@/components/ui/input";
import { useDeletePost } from "@/hooks/use-blog-mutations";
import { useAdminPosts } from "@/hooks/use-blog-queries";

type PostStatus = "Published" | "Draft" | "Scheduled";

function stripHtml(content: string) {
  return content
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function readTimeFromContent(content: string) {
  const words = stripHtml(content).split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min`;
}

interface PostRow {
  id: number;
  title: string;
  category: string;
  status: PostStatus;
  updatedAt: string;
  reads: string;
  comments: number;
  likes: number;
}

const statusFilters: Array<"All" | PostStatus> = [
  "All",
  "Published",
  "Draft",
  "Scheduled",
];

function statusBadgeVariant(status: PostStatus) {
  if (status === "Published") {
    return "success" as const;
  }

  if (status === "Scheduled") {
    return "soft" as const;
  }

  return "secondary" as const;
}

export function AdminPostsPage() {
  const [query, setQuery] = useState("");
  const [activeStatus, setActiveStatus] =
    useState<(typeof statusFilters)[number]>("All");
  const { data: posts = [], isLoading, error } = useAdminPosts();
  const deletePost = useDeletePost();

  const visiblePosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return posts
      .map<PostRow>((post) => ({
        id: post.id,
        title: post.title,
        category: post.category?.name ?? `Category ${post.category_id}`,
        status:
          post.status === "published"
            ? "Published"
            : post.status === "draft"
              ? "Draft"
              : "Scheduled",
        updatedAt:
          post.updated_at ?? post.created_at
            ? new Date(
                post.updated_at ?? post.created_at ?? "",
              ).toLocaleDateString()
            : "Unknown",
        reads: readTimeFromContent(post.content),
        comments: post.comments?.length ?? 0,
        likes: post.likes?.length ?? 0,
      }))
      .filter((post) => {
        const matchesQuery =
          normalizedQuery.length === 0 ||
          `${post.title} ${post.category} ${post.status}`
            .toLowerCase()
            .includes(normalizedQuery);
        const matchesStatus =
          activeStatus === "All" || post.status === activeStatus;

        return matchesQuery && matchesStatus;
      });
  }, [activeStatus, posts, query]);

  const publishedCount = posts.filter(
    (post) => post.status === "published",
  ).length;
  const draftCount = posts.filter((post) => post.status === "draft").length;
  const scheduledCount = posts.filter(
    (post) => post.status !== "published" && post.status !== "draft",
  ).length;

  const handleDelete = async (postId: number) => {
    const shouldDelete = window.confirm(
      "Delete this post? This will remove the content and related records.",
    );

    if (!shouldDelete) {
      return;
    }

    await deletePost.mutateAsync(postId);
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
              Phase 4 admin workspace
            </Badge>
            <div className="space-y-4">
              <CardTitle className="max-w-3xl text-4xl leading-tight md:text-5xl">
                Manage posts with the same structure the API will use.
              </CardTitle>
              <CardDescription className="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                This screen gives the posts area a real operational layout:
                search, filters, action buttons, and a table that can be wired
                to Laravel mutations next.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg">
                <Link to="/admin/posts/new">
                  <Plus className="h-4 w-4" />
                  New post
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/admin">
                  <ArrowRight className="h-4 w-4" />
                  Back to dashboard
                </Link>
              </Button>
            </div>
          </CardHeader>
        </Card>

        <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
          {[
            {
              label: "Published",
              value: publishedCount,
              detail: "Ready for readers",
            },
            {
              label: "Drafts",
              value: draftCount,
              detail: "Waiting for review",
            },
            {
              label: "Scheduled",
              value: scheduledCount,
              detail: "Queued for release",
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
              placeholder="Search posts, categories, or statuses"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {statusFilters.map((filter) => (
              <Button
                key={filter}
                variant={filter === activeStatus ? "default" : "outline"}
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
            Failed to load posts.{" "}
            {error instanceof Error
              ? error.message
              : "Check the API connection."}
          </CardContent>
        </Card>
      ) : null}

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="text-2xl">Posts table</CardTitle>
          <CardDescription>
            A table-first layout is ready for sorting, row actions, and CRUD
            wiring.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              Loading posts from the API...
            </div>
          ) : null}
          <div className="overflow-x-auto rounded-3xl border border-border bg-background">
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
                      <div className="space-y-1">
                        <p className="font-medium text-foreground">
                          {post.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Post #{post.id}
                        </p>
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
                      <div className="space-y-1">
                        <p>{post.reads} reads</p>
                        <p>
                          {post.comments} comments · {post.likes} likes
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link to={`/posts/${post.id}`}>View</Link>
                        </Button>
                        <Button asChild variant="outline" size="sm">
                          <Link to={`/admin/posts/${post.id}/edit`}>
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

          {visiblePosts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              No posts match the current search or status filter.
            </div>
          ) : null}
        </CardContent>
      </Card>

      <section className="grid gap-4 lg:grid-cols-[.9fr_1.1fr]">
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <CalendarDays className="h-5 w-5 text-primary" />
              Workflow notes
            </CardTitle>
            <CardDescription>
              This panel tracks the exact UI pieces the next mutation step
              should connect.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              Sorting and filtering are ready for query hooks.
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3">
              <Clock3 className="h-4 w-4 text-primary" />
              Create and edit forms can be added as dialogs or separate routes.
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Next prep</CardTitle>
            <CardDescription>
              Phase 4 can continue from here with real data mutations and
              row-level actions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>1. Connect the posts table to the API list endpoint.</p>
            <p>2. Add a dialog or route for create and edit forms.</p>
            <p>3. Add delete confirmation and cache invalidation.</p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
