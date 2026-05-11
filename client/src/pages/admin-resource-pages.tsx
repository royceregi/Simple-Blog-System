import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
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
import {
  ApiError,
  getApiErrorDetails,
  getApiErrorMessage,
} from "@/services/http";

type ResourceRow = {
  id: number;
  name: string;
  detail: string;
  status: string;
  metric?: string;
};

type FeedbackTone = "success" | "error" | "info";

type FeedbackMessage = {
  tone: FeedbackTone;
  message: string;
  details?: string[];
};

type SortField = "name" | "detail" | "status" | "metric";

type SortDirection = "asc" | "desc";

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

function compareValue(a: string, b: string) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

function getSortIcon(direction: SortDirection | null) {
  if (direction === "asc") {
    return ArrowUp;
  }

  if (direction === "desc") {
    return ArrowDown;
  }

  return ArrowUpDown;
}

function getFeedbackStyles(tone: FeedbackTone) {
  if (tone === "success") {
    return {
      wrapper:
        "border-emerald-500/20 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100",
      icon: "text-emerald-600 dark:text-emerald-400",
    };
  }

  if (tone === "error") {
    return {
      wrapper: "border-destructive/20 bg-destructive/10 text-destructive",
      icon: "text-destructive",
    };
  }

  return {
    wrapper: "border-border bg-muted/40 text-foreground",
    icon: "text-primary",
  };
}

function FeedbackBanner({ message }: { message: FeedbackMessage }) {
  const styles = getFeedbackStyles(message.tone);
  const Icon = message.tone === "error" ? CircleAlert : CheckCircle2;

  return (
    <div
      className={`flex items-center gap-3 rounded-3xl border px-5 py-4 text-sm ${styles.wrapper}`}
    >
      <Icon className={`h-4 w-4 shrink-0 ${styles.icon}`} />
      <div className="space-y-1">
        <p>{message.message}</p>
        {message.details && message.details.length > 0 ? (
          <ul className="list-disc space-y-1 pl-5 text-xs opacity-90">
            {message.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

function getErrorFeedback(error: unknown, fallbackMessage: string) {
  if (error instanceof ApiError) {
    const details = getApiErrorDetails(error.payload);

    return {
      tone: "error" as const,
      message:
        error.status === 422 && details.length > 0
          ? "Validation failed. Review the details below."
          : getApiErrorMessage(error, fallbackMessage),
      details,
    };
  }

  if (error instanceof Error) {
    return { tone: "error" as const, message: error.message };
  }

  return { tone: "error" as const, message: fallbackMessage };
}

function DeleteConfirmationDialog({
  row,
  open,
  loading,
  onCancel,
  onConfirm,
}: {
  row: ResourceRow | null;
  open: boolean;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onCancel]);

  if (!open || !row) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
      <button
        aria-label="Close delete confirmation dialog"
        className="absolute inset-0 cursor-default"
        type="button"
        onClick={onCancel}
      />
      <div
        aria-labelledby="delete-dialog-title"
        aria-modal="true"
        className="relative z-10 w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-soft"
        role="dialog"
      >
        <div className="space-y-3">
          <Badge variant="warning" className="w-fit">
            Destructive action
          </Badge>
          <h3 id="delete-dialog-title" className="text-2xl font-semibold">
            Delete {row.name}?
          </h3>
          <p className="text-sm leading-6 text-muted-foreground">
            This action cannot be undone. The record will be removed from the
            live admin list and deleted from the API.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={loading}>
            {loading ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </div>
    </div>
  );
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
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ResourceRow | null>(null);

  const noticeFeedback = notice
    ? { tone: "success" as const, message: notice }
    : null;

  const availableStatuses = useMemo(
    () => Array.from(new Set(rows.map((row) => row.status))).sort(compareValue),
    [rows],
  );

  const visibleRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return rows
      .filter((row) => {
        if (statusFilter !== "all" && row.status !== statusFilter) {
          return false;
        }

        if (normalizedQuery.length === 0) {
          return true;
        }

        return `${row.name} ${row.detail} ${row.status} ${row.metric ?? ""}`
          .toLowerCase()
          .includes(normalizedQuery);
      })
      .sort((left, right) => {
        const leftValue = String(left[sortField] ?? "");
        const rightValue = String(right[sortField] ?? "");
        const comparison = compareValue(leftValue, rightValue);

        return sortDirection === "asc" ? comparison : -comparison;
      });
  }, [query, rows, sortDirection, sortField, statusFilter]);

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(visibleRows.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedRows = visibleRows.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [query, rows, sortDirection, sortField, statusFilter]);

  const SortHeader = ({
    field,
    label,
  }: {
    field: SortField;
    label: string;
  }) => {
    const active = sortField === field;
    const Icon = getSortIcon(active ? sortDirection : null);

    return (
      <button
        className="inline-flex items-center gap-2 font-medium transition-colors hover:text-foreground"
        type="button"
        onClick={() => {
          if (active) {
            setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
            return;
          }

          setSortField(field);
          setSortDirection("asc");
        }}
      >
        {label}
        <Icon className="h-3.5 w-3.5" />
      </button>
    );
  };

  const handleDelete = async (row: ResourceRow) => {
    setDeletingId(row.id);

    try {
      await onDelete(row);
      setFeedback({
        tone: "success",
        message: `${row.name} was deleted successfully.`,
      });
    } catch (submissionError) {
      setFeedback(
        getErrorFeedback(
          submissionError,
          `Failed to delete ${row.name}. Please try again.`,
        ),
      );
    } finally {
      setDeletingId(null);
      setPendingDelete(null);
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
        <FeedbackBanner message={feedback} />
      ) : noticeFeedback ? (
        <FeedbackBanner message={noticeFeedback} />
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
          <div className="grid gap-3 lg:grid-cols-[1fr_220px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-11"
                placeholder={`Search ${entityLabel.toLowerCase()}...`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-2.5">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select
                className="w-full bg-transparent text-sm outline-none"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">All statuses</option>
                {availableStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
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
                  <th className="px-4 py-3 font-medium">
                    <SortHeader field="name" label="Name" />
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <SortHeader field="detail" label="Details" />
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <SortHeader field="status" label="Status" />
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <SortHeader field="metric" label="Metric" />
                  </th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedRows.map((row) => (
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
                          onClick={() => setPendingDelete(row)}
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

          {visibleRows.length > 0 ? (
            <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                Showing{" "}
                {Math.min(
                  visibleRows.length,
                  (safeCurrentPage - 1) * pageSize + 1,
                )}
                -{Math.min(safeCurrentPage * pageSize, visibleRows.length)} of{" "}
                {visibleRows.length}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safeCurrentPage === 1}
                  onClick={() =>
                    setCurrentPage((current) => Math.max(1, current - 1))
                  }
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </Button>
                <span className="px-2 text-sm text-muted-foreground">
                  Page {safeCurrentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safeCurrentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((current) =>
                      Math.min(totalPages, current + 1),
                    )
                  }
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : null}

          <DeleteConfirmationDialog
            row={pendingDelete}
            open={Boolean(pendingDelete)}
            loading={pendingDelete ? deletingId === pendingDelete.id : false}
            onCancel={() => setPendingDelete(null)}
            onConfirm={() => {
              if (pendingDelete) {
                void handleDelete(pendingDelete);
              }
            }}
          />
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
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
  const noticeFeedback = notice
    ? { tone: "success" as const, message: notice }
    : null;

  const form = useForm<Record<string, unknown>>({
    defaultValues: {},
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      navigate(backHref, { state: { notice: defaultNotice } });
    } catch (submissionError) {
      if (submissionError instanceof ApiError) {
        setFeedback({ tone: "error", message: submissionError.message });
        return;
      }

      setFeedback({
        tone: "error",
        message: `Failed to save ${entityLabel.toLowerCase()}. Please try again.`,
      });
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
        <FeedbackBanner message={feedback} />
      ) : noticeFeedback ? (
        <FeedbackBanner message={noticeFeedback} />
      ) : null}

      {error ? (
        <FeedbackBanner
          message={getErrorFeedback(
            error,
            `Failed to load ${entityLabel.toLowerCase()}. Please try again.`,
          )}
        />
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
                <Button
                  className="gap-2"
                  type="submit"
                  disabled={form.formState.isSubmitting}
                >
                  <Save className="h-4 w-4" />
                  {form.formState.isSubmitting ? "Saving..." : submitLabel}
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
