import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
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
import { useAuth } from "@/hooks/use-auth";
import { useCreatePost, useUpdatePost } from "@/hooks/use-blog-mutations";
import { useCategories, usePost } from "@/hooks/use-blog-queries";
import { ApiError } from "@/services/http";

const postFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters."),
  content: z.string().min(20, "Content must be at least 20 characters."),
  status: z.enum(["draft", "published"]),
  categoryId: z.number().int().positive("Choose a category."),
  userId: z.number().int().positive(),
});

type PostFormValues = z.infer<typeof postFormSchema>;

export function AdminPostFormPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { postId } = useParams();
  const isEditing = Boolean(postId);
  const { data: post, isLoading: isPostLoading } = usePost(postId ?? "");
  const { data: categories = [], isLoading: isCategoriesLoading } =
    useCategories();
  const createPost = useCreatePost();
  const updatePost = useUpdatePost(postId ?? "");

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
      title: "",
      content: "",
      status: "draft",
      categoryId: 1,
      userId: user?.id ?? 0,
    },
  });

  useEffect(() => {
    if (user?.id) {
      setValue("userId", user.id, {
        shouldValidate: true,
        shouldDirty: false,
      });
    }
  }, [setValue, user?.id]);

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    if (!post) {
      return;
    }

    reset({
      title: post.title,
      content: post.content,
      status: (post.status === "published" ? "published" : "draft") as
        | "draft"
        | "published",
      categoryId: post.categoryId ?? 1,
      userId: post.userId ?? user?.id ?? 0,
    });
  }, [isEditing, post, reset, user?.id]);

  useEffect(() => {
    if (isEditing || categories.length === 0) {
      return;
    }

    setValue("categoryId", categories[0].id, {
      shouldValidate: true,
      shouldDirty: false,
    });
  }, [categories, isEditing, setValue]);

  const onSubmit = async (values: PostFormValues) => {
    try {
      if (isEditing) {
        await updatePost.mutateAsync({
          title: values.title,
          content: values.content,
          status: values.status,
          category_id: values.categoryId,
          user_id: values.userId,
        });
      } else {
        await createPost.mutateAsync({
          title: values.title,
          content: values.content,
          status: values.status,
          category_id: values.categoryId,
          user_id: values.userId,
        });
      }

      navigate("/admin/posts");
    } catch (error) {
      if (error instanceof ApiError) {
        return;
      }

      throw error;
    }
  };

  const submitError = createPost.error ?? updatePost.error;
  const isSaving = createPost.isPending || updatePost.isPending;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader className="space-y-5 p-8 md:p-10">
            <Badge variant="soft" className="w-fit">
              {isEditing ? "Edit post" : "Create post"}
            </Badge>
            <div className="space-y-4">
              <CardTitle className="max-w-3xl text-4xl leading-tight md:text-5xl">
                {isEditing
                  ? "Update a published or draft article."
                  : "Draft a new post for the blog."}
              </CardTitle>
              <CardDescription className="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                This form uses live API mutations, typed validation, and the
                existing admin shell.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg" variant="outline">
                <Link to="/admin/posts">
                  <ArrowLeft className="h-4 w-4" />
                  Back to posts
                </Link>
              </Button>
            </div>
          </CardHeader>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Implementation notes</CardTitle>
            <CardDescription>
              Posts are now wired to real API requests and validation is
              enforced before submit.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              1. The selected category is pulled from the live categories
              endpoint.
            </p>
            <p>
              2. The submit action calls create or update based on the current
              route.
            </p>
            <p>
              3. Query caches refresh after mutation so the dashboard list stays
              in sync.
            </p>
          </CardContent>
        </Card>
      </section>

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="text-2xl">Post details</CardTitle>
          <CardDescription>
            Fill in the blog metadata and body copy below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {(isEditing && isPostLoading) || isCategoriesLoading ? (
            <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              Loading form data...
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              {submitError ? (
                <div className="rounded-3xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                  {submitError.message}
                </div>
              ) : null}

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Title</label>
                  <Input
                    placeholder="Enter a post title"
                    {...register("title")}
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
                    {...register("status")}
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
                  <label className="text-sm font-medium">Author user ID</label>
                  <Input
                    type="number"
                    min={1}
                    {...register("userId", { valueAsNumber: true })}
                  />
                  {errors.userId ? (
                    <p className="text-sm text-destructive">
                      {errors.userId.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Content</label>
                <Textarea
                  placeholder="Write the full article content"
                  {...register("content")}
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
                    ? "Saving..."
                    : isEditing
                      ? "Update post"
                      : "Create post"}
                </Button>
                <Button asChild variant="outline">
                  <Link to="/admin/posts">Cancel</Link>
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
