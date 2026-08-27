import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Clock3, Save } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

import { MarkdownEditor } from '@/components/markdown-editor';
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
import { isAdmin } from '@/lib/roles';
import { ApiError } from '@/services/http';
import { cn } from '@/lib/utils';

const postFormSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  content: z.string().min(20, 'Content must be at least 20 characters.'),
  status: z.enum(['draft', 'published']),
  categoryId: z.number().int().positive('Choose a category.'),
  featuredImageUrl: z
    .string()
    .url('Enter a valid image URL.')
    .or(z.literal(''))
    .optional(),
  tagIds: z.array(z.number().int().positive()),
});

type PostFormValues = z.infer<typeof postFormSchema>;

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
    formState: { errors },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: '',
      content: '',
      status: 'draft',
      categoryId: 1,
      featuredImageUrl: '',
      tagIds: [],
    },
  });

  const watchedContent = useWatch({ control, name: 'content' });
  const watchedTagIds = useWatch({ control, name: 'tagIds' }) ?? [];
  const previewReadTime = useMemo(
    () => estimateReadTime(watchedContent ?? ''),
    [watchedContent]
  );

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
      status: (post.status === 'published' ? 'published' : 'draft') as
        'draft' | 'published',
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

  const toggleTag = (tagId: number) => {
    const next = watchedTagIds.includes(tagId)
      ? watchedTagIds.filter((id) => id !== tagId)
      : [...watchedTagIds, tagId];
    setValue('tagIds', next, { shouldDirty: true, shouldValidate: true });
  };

  const onSubmit = async (values: PostFormValues) => {
    if (cannotManage) {
      return;
    }

    const payload = {
      title: values.title,
      content: values.content,
      status: values.status,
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

      navigate('/dashboard/posts');
    } catch (error) {
      if (error instanceof ApiError) {
        return;
      }

      throw error;
    }
  };

  const submitError = createPost.error ?? updatePost.error;
  const isSaving = createPost.isPending || updatePost.isPending;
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

  return (
    <div className="space-y-6">
      <section className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader className="space-y-5 p-8 md:p-10">
            <Badge variant="soft" className="w-fit">
              {isEditing ? 'Edit article' : 'New article'}
            </Badge>
            <div className="space-y-4">
              <CardTitle className="max-w-3xl text-4xl leading-tight md:text-5xl">
                {isEditing
                  ? 'Update one of your drafts or published articles.'
                  : 'Write and publish from your creator workspace.'}
              </CardTitle>
              <CardDescription className="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                Write in markdown with a live preview, set a cover image, choose
                tags, and publish when you are ready.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg" variant="outline">
                <Link to="/dashboard/posts">
                  <ArrowLeft className="h-4 w-4" />
                  Back to my posts
                </Link>
              </Button>
            </div>
          </CardHeader>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Reading preview</CardTitle>
            <CardDescription>
              Estimated read time updates as you write.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-muted/40 px-4 py-3 text-foreground">
              <Clock3 className="h-4 w-4 text-primary" />
              About {previewReadTime} min read
            </div>
            <p>
              Ownership is assigned from your signed-in account. You can only
              manage articles you created
              {isAdmin(user?.role) ? ' (admins can edit any).' : '.'}
            </p>
          </CardContent>
        </Card>
      </section>

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="text-2xl">Article details</CardTitle>
          <CardDescription>
            Fill in metadata, cover image, tags, and body copy.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadError || cannotManage ? (
            <div className="space-y-4 rounded-3xl border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive">
              <p>
                {cannotManage
                  ? 'You can only edit articles you own.'
                  : loadError}
              </p>
              <Button asChild variant="outline">
                <Link to="/dashboard/posts">Return to my posts</Link>
              </Button>
            </div>
          ) : (isEditing && isPostLoading) ||
            isCategoriesLoading ||
            isTagsLoading ? (
            <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              Loading form data...
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              {submitError ? (
                <div className="rounded-3xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                  {submitError instanceof ApiError && submitError.status === 403
                    ? 'You do not have permission to save this article.'
                    : submitError.message}
                </div>
              ) : null}

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Title</label>
                  <Input
                    placeholder="Enter a post title"
                    {...register('title')}
                  />
                  {errors.title ? (
                    <p className="text-sm text-destructive">
                      {errors.title.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <select
                    className="flex h-11 w-full rounded-full border border-input bg-background px-4 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    {...register('status')}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                  {errors.status ? (
                    <p className="text-sm text-destructive">
                      {errors.status.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Category</label>
                  <Controller
                    control={control}
                    name="categoryId"
                    render={({ field }) => (
                      <select
                        className="flex h-11 w-full rounded-full border border-input bg-background px-4 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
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
                    <p className="text-sm text-destructive">
                      {errors.categoryId.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Featured image URL
                  </label>
                  <Input
                    placeholder="https://picsum.photos/seed/article/1200/630"
                    {...register('featuredImageUrl')}
                  />
                  {errors.featuredImageUrl ? (
                    <p className="text-sm text-destructive">
                      {errors.featuredImageUrl.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium">Tags</label>
                <div className="flex flex-wrap gap-2">
                  {tags.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No tags available yet.
                    </p>
                  ) : (
                    tags.map((tag) => {
                      const selected = watchedTagIds.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => toggleTag(tag.id)}
                          className={cn(
                            'rounded-full border px-3 py-1.5 text-sm transition-colors',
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

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Content (Markdown)
                </label>
                <Controller
                  control={control}
                  name="content"
                  render={({ field }) => (
                    <MarkdownEditor
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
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

              <div className="flex flex-wrap items-center gap-3">
                <Button className="gap-2" type="submit" disabled={isSaving}>
                  <Save className="h-4 w-4" />
                  {isSaving
                    ? 'Saving...'
                    : isEditing
                      ? 'Update article'
                      : 'Create article'}
                </Button>
                <Button asChild variant="outline">
                  <Link to="/dashboard/posts">Cancel</Link>
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
