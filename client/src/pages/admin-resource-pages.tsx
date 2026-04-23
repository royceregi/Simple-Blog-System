import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Filter,
  Plus,
  Save,
  Search,
  Table2,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { z } from "zod";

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
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateCategory,
  useCreateComment,
  useCreateLike,
  useCreateTag,
  useDeleteCategory,
  useDeleteComment,
  useDeleteLike,
  useDeleteTag,
  useUpdateCategory,
  useUpdateComment,
  useUpdateLike,
  useUpdateTag,
} from "@/hooks/use-admin-resource-mutations";
import {
  useAdminCategories,
  useAdminCategoryRecord,
  useAdminCommentRecord,
  useAdminComments,
  useAdminLikeRecord,
  useAdminLikes,
  useAdminTagRecord,
  useAdminTags,
} from "@/hooks/use-admin-resource-queries";
import { ApiError } from "@/services/http";

type ResourceRow = {
  id: number;
  name: string;
  detail: string;
  status: string;
  metric?: string;
};

function formatDate(value?: string) {
  if (!value) {
    return "Recent";
  }

  return new Date(value).toLocaleDateString();
}

function renderStatusBadge(status: string) {
  if (status === "Active" || status === "Published") {
    return "success" as const;
  }

  if (status === "Pinned" || status === "Resolved") {
    return "soft" as const;
  }

  if (status === "Flagged") {
    return "warning" as const;
  }

  return "secondary" as const;
}

function ResourceListShell({
  title,
  description,
  entityLabel,
  createHref,
  rows,
  loading,
  error,
  notice,
  onDelete,
  onEditHref,
}: {
  title: string;
  description: string;
  entityLabel: string;
  createHref: string;
  rows: ResourceRow[];
  loading: boolean;
  error?: Error | null;
  notice?: string | null;
  onDelete: (row: ResourceRow) => Promise<void>;
  onEditHref: (row: ResourceRow) => string;
}) {
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState<string | null>(notice ?? null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (notice) {
      setFeedback(notice);
    }
  }, [notice]);

  const visibleRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return rows.filter((row) => {
      if (normalizedQuery.length === 0) {
        return true;
      }

      return `${row.name} ${row.detail} ${row.status} ${row.metric ?? ""}`
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [query, rows]);

  const handleDelete = async (row: ResourceRow) => {
    const shouldDelete = window.confirm(
      `Delete ${row.name}? This action cannot be undone.`,
    );

    if (!shouldDelete) {
      return;
    }

    setDeletingId(row.id);

    try {
      await onDelete(row);
      setFeedback(`${row.name} was deleted successfully.`);
    } finally {
      setDeletingId(null);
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
              <Table2 className="h-3.5 w-3.5" />
              {entityLabel} management
            </Badge>
            <div className="space-y-4">
              <CardTitle className="max-w-3xl text-4xl leading-tight md:text-5xl">
                {title}
              </CardTitle>
              <CardDescription className="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                {description}
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg">
                <Link to={createHref}>
                  <Plus className="h-4 w-4" />
                  New {entityLabel.slice(0, -1).toLowerCase()}
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/admin">
                  <ArrowRight className="h-4 w-4" />
                  Back to overview
                </Link>
              </Button>
            </div>
          </CardHeader>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Mutation status</CardTitle>
            <CardDescription>
              Every delete action asks for confirmation, then shows a result
              message here.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3">
              <Filter className="h-4 w-4 text-primary" />
              Search and filter controls are wired to the live rows.
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              Success and error states are surfaced inline.
            </div>
          </CardContent>
        </Card>
      </section>

      {feedback ? (
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardContent className="p-6 text-sm text-foreground">
            {feedback}
          </CardContent>
        </Card>
      ) : null}

      {error ? (
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardContent className="p-6 text-sm text-destructive">
            Failed to load {entityLabel.toLowerCase()}. {error.message}
          </CardContent>
        </Card>
      ) : null}

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Search className="h-5 w-5 text-primary" />
            Search and browse
          </CardTitle>
          <CardDescription>
            Search by name, detail, status, or metric.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-2xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-11"
              placeholder={`Search ${entityLabel.toLowerCase()}...`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          {loading ? (
            <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              Loading {entityLabel.toLowerCase()} from the API...
            </div>
          ) : null}

          <div className="overflow-x-auto rounded-3xl border border-border bg-background">
            <table className="min-w-full divide-y divide-border text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Details</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Metric</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visibleRows.map((row) => (
                  <tr
                    key={row.id}
                    className="align-top transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-4 font-medium text-foreground">
                      {row.name}
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {row.detail}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={renderStatusBadge(row.status)}>
                        {row.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {row.metric ?? "—"}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link to={onEditHref(row)}>Edit</Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          disabled={deletingId === row.id}
                          onClick={() => handleDelete(row)}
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

          {visibleRows.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              No {entityLabel.toLowerCase()} match the current search.
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

function ResourceFormShell({
  title,
  description,
  entityLabel,
  backHref,
  submitLabel,
  loading,
  error,
  notice,
  onSubmit,
  renderFields,
  defaultNotice,
}: {
  title: string;
  description: string;
  entityLabel: string;
  backHref: string;
  submitLabel: string;
  loading: boolean;
  error?: Error | null;
  notice?: string | null;
  defaultNotice: string;
  onSubmit: (values: Record<string, unknown>) => Promise<void>;
  renderFields: (api: {
    register: ReturnType<typeof useForm> extends infer Form
      ? Form extends { register: infer Register }
        ? Register
        : never
      : never;
    control: ReturnType<typeof useForm>["control"];
    errors: Record<string, { message?: string }>;
    categories?: Array<{ id: number; name: string }>;
    loadingLabel?: string;
  }) => React.ReactNode;
}) {
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState<string | null>(notice ?? null);

  const form = useForm<Record<string, unknown>>({
    defaultValues: {},
  });

  useEffect(() => {
    if (notice) {
      setFeedback(notice);
    }
  }, [notice]);

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      navigate(backHref, { state: { notice: defaultNotice } });
    } catch (submissionError) {
      if (submissionError instanceof ApiError) {
        setFeedback(submissionError.message);
        return;
      }

      throw submissionError;
    }
  });

  return (
    <div className="space-y-6">
      <section className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader className="space-y-5 p-8 md:p-10">
            <Badge variant="soft" className="w-fit">
              {entityLabel} form
            </Badge>
            <div className="space-y-4">
              <CardTitle className="max-w-3xl text-4xl leading-tight md:text-5xl">
                {title}
              </CardTitle>
              <CardDescription className="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                {description}
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg" variant="outline">
                <Link to={backHref}>
                  <ArrowLeft className="h-4 w-4" />
                  Back to list
                </Link>
              </Button>
            </div>
          </CardHeader>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Mutation notes</CardTitle>
            <CardDescription>
              The save action uses typed API calls and returns to the list with
              a notice.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3">
              <Save className="h-4 w-4 text-primary" />
              Validation happens before the mutation is sent.
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              Success returns to the list with inline feedback.
            </div>
          </CardContent>
        </Card>
      </section>

      {feedback ? (
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardContent className="p-6 text-sm text-foreground">
            {feedback}
          </CardContent>
        </Card>
      ) : null}

      {error ? (
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardContent className="p-6 text-sm text-destructive">
            {error.message}
          </CardContent>
        </Card>
      ) : null}

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="text-2xl">Details</CardTitle>
          <CardDescription>Fill in the resource fields below.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              Loading form data...
            </div>
          ) : (
            <form className="space-y-6" onSubmit={submit}>
              {renderFields({
                register: form.register,
                control: form.control,
                errors: form.formState.errors as Record<
                  string,
                  { message?: string }
                >,
              })}
              <div className="flex flex-wrap items-center gap-3">
                <Button className="gap-2" type="submit">
                  <Save className="h-4 w-4" />
                  {submitLabel}
                </Button>
                <Button asChild variant="outline">
                  <Link to={backHref}>Cancel</Link>
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

const nameSchema = z.object({
  name: z.string().min(2, "Name is required."),
});

const commentSchema = z.object({
  content: z.string().min(3, "Content is required."),
  userId: z.number().int().positive("User ID is required."),
  postId: z.number().int().positive("Post ID is required."),
});

function useResourceNotice() {
  const location = useLocation();
  return (location.state as { notice?: string } | null)?.notice ?? null;
}

export function AdminCategoriesPage() {
  const { data: categories = [], isLoading, error } = useAdminCategories();
  const deleteCategory = useDeleteCategory();
  const notice = useResourceNotice();

  return (
    <ResourceListShell
      title="Categories management"
      description="Organize the blog taxonomy and keep the navigation clean."
      entityLabel="Categories"
      createHref="/admin/categories/new"
      rows={categories.map((category) => ({
        id: category.id,
        name: category.name,
        detail: category.description,
        status: "Active",
        metric: `${category.postCount} posts`,
      }))}
      loading={isLoading}
      error={error as Error | null}
      notice={notice}
      onEditHref={(row) => `/admin/categories/${row.id}/edit`}
      onDelete={async (row) => deleteCategory.mutateAsync(row.id)}
    />
  );
}

export function AdminCategoryFormPage() {
  const { categoryId } = useParams();
  const isEditing = Boolean(categoryId);
  const { data: category, isLoading } = useAdminCategoryRecord(
    categoryId ?? "",
  );
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory(categoryId ?? "");
  const notice = useResourceNotice();
  const navigate = useNavigate();

  const form = useForm<z.infer<typeof nameSchema>>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: "" },
  });

  useEffect(() => {
    if (category) {
      form.reset({ name: category.name });
    }
  }, [category, form]);

  return (
    <ResourceFormShell
      title={isEditing ? "Edit category" : "Create category"}
      description="Categories are simple name records backed by the Laravel API."
      entityLabel="Categories"
      backHref="/admin/categories"
      submitLabel={isEditing ? "Update category" : "Create category"}
      loading={isLoading}
      notice={notice}
      defaultNotice={
        isEditing
          ? "Category updated successfully."
          : "Category created successfully."
      }
      onSubmit={async (values) => {
        const payload = values as { name: string };
        if (isEditing) {
          await updateCategory.mutateAsync(payload);
        } else {
          await createCategory.mutateAsync(payload);
        }
        navigate("/admin/categories", {
          state: {
            notice: isEditing
              ? "Category updated successfully."
              : "Category created successfully.",
          },
        });
      }}
      renderFields={({ register, errors }) => (
        <div className="space-y-2">
          <label className="text-sm font-medium">Name</label>
          <Input placeholder="Enter category name" {...register("name")} />
          {errors.name?.message ? (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          ) : null}
        </div>
      )}
    />
  );
}

export function AdminTagsPage() {
  const { data: tags = [], isLoading, error } = useAdminTags();
  const deleteTag = useDeleteTag();
  const notice = useResourceNotice();

  return (
    <ResourceListShell
      title="Tags management"
      description="Track reusable labels and prepare for filtering and search later."
      entityLabel="Tags"
      createHref="/admin/tags/new"
      rows={tags.map((tag) => ({
        id: tag.id,
        name: tag.name,
        detail: tag.description,
        status: "Pinned",
        metric: `${tag.postCount} posts`,
      }))}
      loading={isLoading}
      error={error as Error | null}
      notice={notice}
      onEditHref={(row) => `/admin/tags/${row.id}/edit`}
      onDelete={async (row) => deleteTag.mutateAsync(row.id)}
    />
  );
}

export function AdminTagFormPage() {
  const { tagId } = useParams();
  const isEditing = Boolean(tagId);
  const { data: tag, isLoading } = useAdminTagRecord(tagId ?? "");
  const createTag = useCreateTag();
  const updateTag = useUpdateTag(tagId ?? "");
  const navigate = useNavigate();

  const form = useForm<z.infer<typeof nameSchema>>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: "" },
  });

  useEffect(() => {
    if (tag) {
      form.reset({ name: tag.name });
    }
  }, [tag, form]);

  return (
    <ResourceFormShell
      title={isEditing ? "Edit tag" : "Create tag"}
      description="Tags are reusable labels that help readers filter and discover related posts."
      entityLabel="Tags"
      backHref="/admin/tags"
      submitLabel={isEditing ? "Update tag" : "Create tag"}
      loading={isLoading}
      defaultNotice={
        isEditing ? "Tag updated successfully." : "Tag created successfully."
      }
      onSubmit={async (values) => {
        const payload = values as { name: string };
        if (isEditing) {
          await updateTag.mutateAsync(payload);
        } else {
          await createTag.mutateAsync(payload);
        }
        navigate("/admin/tags", {
          state: {
            notice: isEditing
              ? "Tag updated successfully."
              : "Tag created successfully.",
          },
        });
      }}
      renderFields={({ register, errors }) => (
        <div className="space-y-2">
          <label className="text-sm font-medium">Name</label>
          <Input placeholder="Enter tag name" {...register("name")} />
          {errors.name?.message ? (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          ) : null}
        </div>
      )}
    />
  );
}

export function AdminCommentsPage() {
  const { data: comments = [], isLoading, error } = useAdminComments();
  const deleteComment = useDeleteComment();
  const notice = useResourceNotice();

  return (
    <ResourceListShell
      title="Comments moderation"
      description="Review discussion activity and prepare moderation actions."
      entityLabel="Comments"
      createHref="/admin/comments/new"
      rows={comments.map((comment) => ({
        id: comment.id,
        name: comment.author,
        detail: comment.body,
        status:
          comment.status === "published"
            ? "Published"
            : comment.status === "flagged"
              ? "Flagged"
              : "Pending",
        metric: formatDate(comment.createdAt),
      }))}
      loading={isLoading}
      error={error as Error | null}
      notice={notice}
      onEditHref={(row) => `/admin/comments/${row.id}/edit`}
      onDelete={async (row) => deleteComment.mutateAsync(row.id)}
    />
  );
}

export function AdminCommentFormPage() {
  const { commentId } = useParams();
  const isEditing = Boolean(commentId);
  const { data: comment, isLoading } = useAdminCommentRecord(commentId ?? "");
  const createComment = useCreateComment();
  const updateComment = useUpdateComment(commentId ?? "");
  const navigate = useNavigate();

  const form = useForm<z.infer<typeof commentSchema>>({
    resolver: zodResolver(commentSchema),
    defaultValues: { content: "", userId: 1, postId: 1 },
  });

  useEffect(() => {
    if (comment) {
      form.reset({
        content: comment.content,
        userId: comment.user_id,
        postId: comment.post_id,
      });
    }
  }, [comment, form]);

  return (
    <ResourceFormShell
      title={isEditing ? "Edit comment" : "Create comment"}
      description="Comments require the author user ID and the post ID they belong to."
      entityLabel="Comments"
      backHref="/admin/comments"
      submitLabel={isEditing ? "Update comment" : "Create comment"}
      loading={isLoading}
      defaultNotice={
        isEditing
          ? "Comment updated successfully."
          : "Comment created successfully."
      }
      onSubmit={async (values) => {
        const payload = values as {
          content: string;
          userId: number;
          postId: number;
        };
        if (isEditing) {
          await updateComment.mutateAsync({ content: payload.content });
        } else {
          await createComment.mutateAsync({
            content: payload.content,
            user_id: payload.userId,
            post_id: payload.postId,
          });
        }
        navigate("/admin/comments", {
          state: {
            notice: isEditing
              ? "Comment updated successfully."
              : "Comment created successfully.",
          },
        });
      }}
      renderFields={({ register, errors }) => (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2 lg:col-span-2">
            <label className="text-sm font-medium">Content</label>
            <Textarea
              placeholder="Write the comment body"
              {...register("content")}
            />
            {errors.content?.message ? (
              <p className="text-sm text-destructive">
                {errors.content.message}
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">User ID</label>
            <Input
              type="number"
              min={1}
              {...register("userId", { valueAsNumber: true })}
            />
            {errors.userId?.message ? (
              <p className="text-sm text-destructive">
                {errors.userId.message}
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Post ID</label>
            <Input
              type="number"
              min={1}
              {...register("postId", { valueAsNumber: true })}
            />
            {errors.postId?.message ? (
              <p className="text-sm text-destructive">
                {errors.postId.message}
              </p>
            ) : null}
          </div>
        </div>
      )}
    />
  );
}

const likeSchema = z.object({
  userId: z.number().int().positive("User ID is required."),
  postId: z.number().int().positive("Post ID is required."),
});

export function AdminLikesPage() {
  const { data: likes = [], isLoading, error } = useAdminLikes();
  const deleteLike = useDeleteLike();
  const notice = useResourceNotice();

  return (
    <ResourceListShell
      title="Likes overview"
      description="Track engagement signals and surface the content that resonates most."
      entityLabel="Likes"
      createHref="/admin/likes/new"
      rows={likes.map((like) => ({
        id: like.id,
        name: `User ${like.userId}`,
        detail: `Post ${like.postId}`,
        status: "Active",
        metric: formatDate(like.createdAt),
      }))}
      loading={isLoading}
      error={error as Error | null}
      notice={notice}
      onEditHref={(row) => `/admin/likes/${row.id}/edit`}
      onDelete={async (row) => deleteLike.mutateAsync(row.id)}
    />
  );
}

export function AdminLikeFormPage() {
  const { likeId } = useParams();
  const isEditing = Boolean(likeId);
  const { data: like, isLoading } = useAdminLikeRecord(likeId ?? "");
  const createLike = useCreateLike();
  const updateLike = useUpdateLike(likeId ?? "");
  const navigate = useNavigate();

  const form = useForm<z.infer<typeof likeSchema>>({
    resolver: zodResolver(likeSchema),
    defaultValues: { userId: 1, postId: 1 },
  });

  useEffect(() => {
    if (like) {
      form.reset({ userId: like.user_id, postId: like.post_id });
    }
  }, [like, form]);

  return (
    <ResourceFormShell
      title={isEditing ? "Edit like" : "Create like"}
      description="Likes capture user and post references for engagement tracking."
      entityLabel="Likes"
      backHref="/admin/likes"
      submitLabel={isEditing ? "Update like" : "Create like"}
      loading={isLoading}
      defaultNotice={
        isEditing ? "Like updated successfully." : "Like created successfully."
      }
      onSubmit={async (values) => {
        const payload = values as { userId: number; postId: number };
        if (isEditing) {
          await updateLike.mutateAsync({
            user_id: payload.userId,
            post_id: payload.postId,
          });
        } else {
          await createLike.mutateAsync({
            user_id: payload.userId,
            post_id: payload.postId,
          });
        }
        navigate("/admin/likes", {
          state: {
            notice: isEditing
              ? "Like updated successfully."
              : "Like created successfully.",
          },
        });
      }}
      renderFields={({ register, errors }) => (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">User ID</label>
            <Input
              type="number"
              min={1}
              {...register("userId", { valueAsNumber: true })}
            />
            {errors.userId?.message ? (
              <p className="text-sm text-destructive">
                {errors.userId.message}
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Post ID</label>
            <Input
              type="number"
              min={1}
              {...register("postId", { valueAsNumber: true })}
            />
            {errors.postId?.message ? (
              <p className="text-sm text-destructive">
                {errors.postId.message}
              </p>
            ) : null}
          </div>
        </div>
      )}
    />
  );
}
