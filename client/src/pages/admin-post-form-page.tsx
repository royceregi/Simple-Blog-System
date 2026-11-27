import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  Clock3,
  Film,
  Globe,
  History,
  ImageIcon,
  ListTree,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

import { CoverMedia } from '@/components/cover-media';
import { MarkdownEditor } from '@/components/markdown-editor';
import { isVideoCover } from '@/lib/cover-media';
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
import { useAuth } from '@/hooks/use-auth';
import { useCreatePost, useUpdatePost } from '@/hooks/use-blog-mutations';
import { useCategories, usePost, useTags } from '@/hooks/use-blog-queries';
import { extractMarkdownToc } from '@/lib/markdown-toc';
import { isAdmin } from '@/lib/roles';
import { cn } from '@/lib/utils';
import { ApiError } from '@/services/http';

const postFormSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  content: z.string().min(20, 'Content must be at least 20 characters.'),
  categoryId: z.number().int().positive('Choose a category.'),
  featuredImageUrl: z
    .string()
    .url('Enter a valid image URL.')
    .or(z.literal(''))
    .optional(),
  tagIds: z.array(z.number().int().positive()),
});

type PostFormValues = z.infer<typeof postFormSchema>;

interface AutosavedDraft {
  title: string;
  content: string;
  categoryId: number;
  featuredImageUrl?: string;
  tagIds: number[];
  savedAt: string;
}

function estimateReadTime(content: string) {
  const words = content
    .replace(/<[^>]*>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function AdminPostFormPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { postId } = useParams();
  const isEditing = Boolean(postId);
  const draftStorageKey = `sbs_editor_draft_${postId ?? 'new'}`;

  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [coverKindOverride, setCoverKindOverride] = useState<
    'image' | 'video' | null
  >(null);
  const [imagePreviewError, setImagePreviewError] = useState(false);
  const [lastSavedLabel, setLastSavedLabel] = useState<string | null>(null);
  const [restorableDraft, setRestorableDraft] =
    useState<AutosavedDraft | null>(() => {
      try {
        const raw = localStorage.getItem(draftStorageKey);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as AutosavedDraft;
        return parsed && (parsed.title || parsed.content) ? parsed : null;
      } catch {
        return null;
      }
    });

  const {
    data: post,
    isLoading: isPostLoading,
    isError: isPostError,
    error: postError,
  } = usePost(postId ?? '');
  const { data: categories = [], isLoading: isCategoriesLoading } =
    useCategories();
  const { data: tags = [], isLoading: isTagsLoading } = useTags();
  const createPost = useCreatePost();
  const updatePost = useUpdatePost(postId ?? '');

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: '',
      content: '',
      categoryId: 1,
      featuredImageUrl: '',
      tagIds: [],
    },
  });

  const watchedValues = useWatch({ control });
  const watchedContent = watchedValues.content ?? '';
  const watchedTagIds = watchedValues.tagIds ?? [];
  const watchedImageUrl = watchedValues.featuredImageUrl?.trim() ?? '';
  const coverKind: 'image' | 'video' =
    coverKindOverride ??
    (isVideoCover(watchedImageUrl || post?.featuredImageUrl) ? 'video' : 'image');

  const previewReadTime = useMemo(
    () => estimateReadTime(watchedContent),
    [watchedContent]
  );
  const tocHeadings = useMemo(
    () => extractMarkdownToc(watchedContent),
    [watchedContent]
  );

  const insertSectionHeading = () => {
    const prefix = watchedContent.trim() ? '\n\n## New Section\n\n' : '## New Section\n\n';
    setValue('content', `${watchedContent}${prefix}`, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const cannotManage =
    isEditing &&
    Boolean(post) &&
    Boolean(user) &&
    post!.userId !== user!.id &&
    !isAdmin(user!.role);

  useEffect(() => {
    if (!isEditing || !post) {
      return;
    }

    reset({
      title: post.title,
      content: post.content,
      categoryId: post.categoryId ?? 1,
      featuredImageUrl: post.featuredImageUrl ?? '',
      tagIds: post.tagIds ?? [],
    });
  }, [isEditing, post, reset]);

  useEffect(() => {
    if (isEditing || categories.length === 0) {
      return;
    }

    setValue('categoryId', categories[0].id, {
      shouldValidate: true,
      shouldDirty: false,
    });
  }, [categories, isEditing, setValue]);

  // Autosave dirty changes to localStorage
  useEffect(() => {
    if (!isDirty) {
      return;
    }

    const timer = window.setTimeout(() => {
      try {
        const snapshot: AutosavedDraft = {
          title: watchedValues.title ?? '',
          content: watchedValues.content ?? '',
          categoryId: watchedValues.categoryId ?? 1,
          featuredImageUrl: watchedValues.featuredImageUrl ?? '',
          tagIds: watchedValues.tagIds ?? [],
          savedAt: new Date().toISOString(),
        };
        localStorage.setItem(draftStorageKey, JSON.stringify(snapshot));
        setLastSavedLabel(
          `Saved locally at ${new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}`
        );
      } catch {
        // ignore quota errors
      }
    }, 800);

    return () => window.clearTimeout(timer);
  }, [draftStorageKey, isDirty, watchedValues]);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const applyRestoredDraft = () => {
    if (!restorableDraft) return;
    reset(
      {
        title: restorableDraft.title,
        content: restorableDraft.content,
        categoryId: restorableDraft.categoryId,
        featuredImageUrl: restorableDraft.featuredImageUrl ?? '',
        tagIds: restorableDraft.tagIds ?? [],
      },
      { keepDirty: true }
    );
    setRestorableDraft(null);
  };

  const dismissRestoredDraft = () => {
    try {
      localStorage.removeItem(draftStorageKey);
    } catch {
      // ignore
    }
    setRestorableDraft(null);
  };

  const toggleTag = (tagId: number) => {
    const next = watchedTagIds.includes(tagId)
      ? watchedTagIds.filter((id) => id !== tagId)
      : [...watchedTagIds, tagId];
    setValue('tagIds', next, { shouldDirty: true, shouldValidate: true });
  };

  const submitWithStatus = (targetStatus: 'draft' | 'published') =>
    handleSubmit(async (values) => {
      if (cannotManage) {
        return;
      }

      const payload = {
        title: values.title,
        content: values.content,
        status: targetStatus,
        category_id: values.categoryId,
        tag_ids: values.tagIds,
        featured_image_url: values.featuredImageUrl?.trim()
          ? values.featuredImageUrl.trim()
          : null,
      };

      try {
        if (isEditing) {
          await updatePost.mutateAsync(payload);
        } else {
          await createPost.mutateAsync(payload);
        }

        try {
          localStorage.removeItem(draftStorageKey);
        } catch {
          // ignore
        }

        navigate('/dashboard/posts');
      } catch (error) {
        if (error instanceof ApiError) {
          return;
        }
        throw error;
      }
    });

  const submitError = createPost.error ?? updatePost.error;
  const isSaving = createPost.isPending || updatePost.isPending;
  const currentStatus =
    isEditing && post?.status === 'published' ? 'published' : 'draft';

  const loadError =
    isPostError && postError instanceof ApiError
      ? postError.status === 403
        ? 'You do not have permission to edit this article.'
        : postError.status === 404
          ? 'This article could not be found.'
          : postError.message
      : isPostError
        ? 'Unable to load this article.'
        : null;

  if (loadError || cannotManage) {
    return (
      <Card className="border-destructive/30 bg-destructive/10">
        <CardHeader>
          <CardTitle className="text-2xl text-destructive">
            Unable to open studio
          </CardTitle>
          <CardDescription className="text-destructive">
            {cannotManage ? 'You can only edit articles you own.' : loadError}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <Link to="/dashboard/posts">Return to my posts</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (
    (isEditing && isPostLoading) ||
    isCategoriesLoading ||
    isTagsLoading
  ) {
    return (
      <div className="rounded-[12px] border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
        Loading studio workspace...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Sticky Studio Action Bar */}
      <div className="sticky top-[84px] z-10 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-border bg-background/90 px-4 py-3 shadow-soft backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link to="/dashboard/posts">
              <ArrowLeft className="h-4 w-4" />
              My posts
            </Link>
          </Button>
          <Badge variant={currentStatus === 'published' ? 'published' : 'draft'}>
            {currentStatus === 'published' ? 'Published' : 'Draft'}
          </Badge>
          {lastSavedLabel ? (
            <span className="font-mono text-[11px] text-muted-foreground">
              {lastSavedLabel}
            </span>
          ) : isDirty ? (
            <span className="font-mono text-[11px] text-warning">
              Unsaved changes
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setInspectorOpen((prev) => !prev)}
            aria-label={inspectorOpen ? 'Hide inspector' : 'Show inspector'}
          >
            {inspectorOpen ? (
              <PanelRightClose className="h-4 w-4" />
            ) : (
              <PanelRightOpen className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">Inspector</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSaving}
            onClick={submitWithStatus('draft')}
          >
            <Save className="h-4 w-4" />
            {isSaving
              ? 'Saving...'
              : currentStatus === 'published'
                ? 'Move to draft'
                : 'Save draft'}
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={isSaving}
            onClick={submitWithStatus('published')}
          >
            <Globe className="h-4 w-4" />
            {isSaving
              ? 'Saving...'
              : currentStatus === 'published'
                ? 'Update published'
                : 'Publish'}
          </Button>
        </div>
      </div>

      {restorableDraft ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-primary/25 bg-accent/60 px-4 py-3 text-sm">
          <div className="flex items-center gap-2 text-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            <span>
              An autosaved local draft from{' '}
              {new Date(restorableDraft.savedAt).toLocaleString()} was found.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="default"
              onClick={applyRestoredDraft}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore draft
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={dismissRestoredDraft}
            >
              Dismiss
            </Button>
          </div>
        </div>
      ) : null}

      {submitError ? (
        <div className="rounded-[12px] border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {submitError instanceof ApiError && submitError.status === 403
            ? 'You do not have permission to save this article.'
            : submitError.message}
        </div>
      ) : null}

      {/* Studio Workspace Grid */}
      <div
        className={cn(
          'grid gap-6',
          inspectorOpen ? 'lg:grid-cols-[minmax(0,1fr)_320px]' : 'grid-cols-1'
        )}
      >
        {/* Primary Writing Canvas */}
        <div className="space-y-4">
          <div className="rounded-[12px] border border-border bg-card p-5 shadow-soft sm:p-6">
            <input
              type="text"
              placeholder="Article title..."
              aria-label="Article title"
              className="w-full border-0 bg-transparent font-display text-3xl font-medium tracking-tight text-foreground placeholder:text-muted-foreground/60 focus:outline-none sm:text-4xl"
              {...register('title')}
            />
            {errors.title ? (
              <p className="mt-2 text-sm text-destructive">
                {errors.title.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Controller
              control={control}
              name="content"
              render={({ field }) => (
                <MarkdownEditor
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  defaultMode="split"
                  aria-invalid={Boolean(errors.content)}
                  placeholder={
                    '## Start writing\n\nUse **bold**, _italic_, [links](https://), and ![images](https://…).'
                  }
                />
              )}
            />
            {errors.content ? (
              <p className="text-sm text-destructive">
                {errors.content.message}
              </p>
            ) : null}
          </div>
        </div>

        {/* 320px Inspector Panel */}
        {inspectorOpen ? (
          <aside className="space-y-4">
            <Card className="border-border/80 bg-card shadow-soft">
              <CardHeader className="pb-3">
                <CardTitle className="text-xl">Article Settings</CardTitle>
                <CardDescription>
                  Metadata, taxonomy, and cover artwork.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex items-center justify-between rounded-[8px] border border-border bg-muted/40 px-3.5 py-2.5 text-sm">
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <Clock3 className="h-4 w-4 text-primary" />
                    Estimated read
                  </span>
                  <span className="font-mono text-xs font-medium text-foreground">
                    {previewReadTime} min read
                  </span>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Category
                  </label>
                  <Controller
                    control={control}
                    name="categoryId"
                    render={({ field }) => (
                      <select
                        className="flex h-10 w-full rounded-[8px] border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        value={field.value}
                        onChange={(event) =>
                          field.onChange(Number(event.target.value))
                        }
                      >
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    )}
                  />
                  {errors.categoryId ? (
                    <p className="text-xs text-destructive">
                      {errors.categoryId.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Cover Media
                    </label>
                    <div className="flex items-center gap-1 rounded-full border border-border bg-muted/40 p-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setCoverKindOverride('image');
                          setImagePreviewError(false);
                        }}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors',
                          coverKind === 'image'
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <ImageIcon className="h-3 w-3" />
                        Image
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCoverKindOverride('video');
                          setImagePreviewError(false);
                        }}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors',
                          coverKind === 'video'
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <Film className="h-3 w-3" />
                        Trailer
                      </button>
                    </div>
                  </div>
                  <Input
                    placeholder={
                      coverKind === 'video'
                        ? 'https://example.com/trailer.mp4 or YouTube/Vimeo URL'
                        : 'https://picsum.photos/seed/article/1200/630'
                    }
                    {...register('featuredImageUrl', {
                      onChange: () => setImagePreviewError(false),
                    })}
                  />
                  <p className="text-[11px] text-muted-foreground">
                    {coverKind === 'video'
                      ? 'Supports direct .mp4/.webm videos, YouTube, or Vimeo links.'
                      : 'Paste an image URL for your article cover.'}
                  </p>
                  {errors.featuredImageUrl ? (
                    <p className="text-xs text-destructive">
                      {errors.featuredImageUrl.message}
                    </p>
                  ) : null}

                  {watchedImageUrl ? (
                    <div className="relative mt-2 aspect-[16/9] overflow-hidden rounded-[8px] border border-border bg-muted">
                      {imagePreviewError ? (
                        <div className="flex h-full items-center justify-center gap-2 text-xs text-muted-foreground">
                          {coverKind === 'video' ? (
                            <Film className="h-4 w-4" />
                          ) : (
                            <ImageIcon className="h-4 w-4" />
                          )}
                          Unable to load preview
                        </div>
                      ) : (
                        <CoverMedia
                          src={watchedImageUrl}
                          alt="Cover preview"
                          preferredKind={coverKind}
                          variant="interactive"
                          onError={() => setImagePreviewError(true)}
                        />
                      )}
                    </div>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Tags ({watchedTagIds.length} selected)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {tags.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        No tags available yet.
                      </p>
                    ) : (
                      tags.map((tag) => {
                        const selected = watchedTagIds.includes(tag.id);
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleTag(tag.id)}
                            className={cn(
                              'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
                              selected
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
                            )}
                          >
                            {tag.name}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-card shadow-soft">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <ListTree className="h-4 w-4 text-primary" />
                    Sections Index
                  </CardTitle>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {tocHeadings.length}
                  </span>
                </div>
                <CardDescription>
                  Headings (<code className="font-mono">##</code>) appear in the
                  reader&apos;s Table of Contents.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {tocHeadings.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No headings yet. Add a section heading to generate a
                    clickable Table of Contents on the reading page.
                  </p>
                ) : (
                  <ul className="space-y-1 text-xs">
                    {tocHeadings.map((heading) => (
                      <li
                        key={heading.id}
                        className={cn(
                          'truncate rounded-[8px] px-2.5 py-1.5 text-foreground bg-muted/40',
                          heading.level === 3 && 'ml-3',
                          heading.level === 4 && 'ml-6'
                        )}
                      >
                        {heading.text}
                      </li>
                    ))}
                  </ul>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={insertSectionHeading}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add section heading
                </Button>
              </CardContent>
            </Card>

            {isEditing && post && post.editHistory.length > 0 ? (
              <Card className="border-border/80 bg-card shadow-soft">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <History className="h-4 w-4 text-primary" />
                    Revision Log
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {post.editHistory.slice(0, 5).map((entry) => (
                    <div
                      key={entry.id}
                      className="border-l-2 border-border pl-3 text-xs"
                    >
                      <p className="font-medium text-foreground">
                        {entry.summary}
                      </p>
                      <p className="text-muted-foreground">
                        {entry.editorName} ·{' '}
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ) : null}
          </aside>
        ) : null}
      </div>
    </div>
  );
}
