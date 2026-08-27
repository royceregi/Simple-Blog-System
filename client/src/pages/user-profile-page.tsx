import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Lock, Mail, Newspaper, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useParams } from 'react-router-dom';
import { z } from 'zod';

import { PostListCard } from '@/components/post-list-card';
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
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';
import { usePublicUser } from '@/hooks/use-blog-queries';
import { blogApi } from '@/services/blog-api';
import { getApiErrorMessage } from '@/services/http';

const profileSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters.'),
    email: z.string().email('Enter a valid email address.'),
    password: z.string().optional(),
    password_confirmation: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    const password = values.password ?? '';
    const confirmation = values.password_confirmation ?? '';

    if (!password && !confirmation) {
      return;
    }

    if (password.length < 6) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['password'],
        message: 'Password must be at least 6 characters.',
      });
    }

    if (password !== confirmation) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['password_confirmation'],
        message: 'Passwords do not match.',
      });
    }
  });

type ProfileFormValues = z.infer<typeof profileSchema>;

function formatJoinedDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
  });
}

export function UserProfilePage() {
  const { userId = '' } = useParams();
  const queryClient = useQueryClient();
  const { user: authUser, isAuthenticated, setUser } = useAuth();
  const { data: profile, isLoading, isError } = usePublicUser(userId);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const isOwnProfile = isAuthenticated && authUser?.id === profile?.id;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      password_confirmation: '',
    },
  });

  useEffect(() => {
    if (!profile || !isOwnProfile) {
      return;
    }

    reset({
      name: profile.name,
      email: profile.email ?? '',
      password: '',
      password_confirmation: '',
    });
  }, [isOwnProfile, profile, reset]);

  const onSubmit = async (values: ProfileFormValues) => {
    if (!profile) {
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSaving(true);

    try {
      const updated = await blogApi.updateUserProfile(profile.id, {
        name: values.name,
        email: values.email,
        ...(values.password
          ? {
              password: values.password,
              password_confirmation: values.password_confirmation,
            }
          : {}),
      });

      queryClient.setQueryData(['public', 'user', String(profile.id)], updated);
      queryClient.setQueryData(['public', 'user', profile.id], updated);

      if (updated.email && updated.role) {
        setUser({
          id: updated.id,
          name: updated.name,
          email: updated.email,
          role: updated.role,
        });
      }

      reset({
        name: updated.name,
        email: updated.email ?? '',
        password: '',
        password_confirmation: '',
      });
      setSuccessMessage('Profile updated successfully.');
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Unable to update profile.'));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="space-y-4">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-14 w-72 rounded-2xl" />
          <Skeleton className="h-5 w-48 rounded-full" />
        </div>
        <section className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card
              key={index}
              className="border-border/70 bg-card/90 shadow-soft"
            >
              <CardHeader className="space-y-3">
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-8 w-4/5 rounded-2xl" />
                <Skeleton className="h-16 w-full rounded-2xl" />
              </CardHeader>
            </Card>
          ))}
        </section>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="text-3xl">Profile not found</CardTitle>
          <CardDescription>
            This user may not exist, or their profile is unavailable.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Badge variant="soft" className="w-fit">
          {isOwnProfile ? 'Your profile' : 'Author profile'}
        </Badge>
        <h1 className="font-display text-4xl leading-tight md:text-5xl">
          {profile.name}
        </h1>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="h-4 w-4" />
            Joined {formatJoinedDate(profile.createdAt)}
          </span>
          <span className="inline-flex items-center gap-2">
            <Newspaper className="h-4 w-4" />
            {profile.postsCount}{' '}
            {profile.postsCount === 1 ? 'published post' : 'published posts'}
          </span>
          {isOwnProfile && profile.role ? (
            <Badge variant="outline" className="capitalize">
              {profile.role}
            </Badge>
          ) : null}
        </div>
      </div>

      {isOwnProfile ? (
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Account details</CardTitle>
            <CardDescription>
              Update your name, email, or password. Leave password blank to keep
              your current one.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
              {errorMessage ? (
                <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {errorMessage}
                </div>
              ) : null}
              {successMessage ? (
                <div className="rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary">
                  {successMessage}
                </div>
              ) : null}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="profile-name">
                    Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="profile-name"
                      className="pl-11"
                      autoComplete="name"
                      {...register('name')}
                    />
                  </div>
                  {errors.name ? (
                    <p className="text-sm text-destructive">
                      {errors.name.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label
                    className="text-sm font-medium"
                    htmlFor="profile-email"
                  >
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="profile-email"
                      className="pl-11"
                      type="email"
                      autoComplete="email"
                      {...register('email')}
                    />
                  </div>
                  {errors.email ? (
                    <p className="text-sm text-destructive">
                      {errors.email.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label
                    className="text-sm font-medium"
                    htmlFor="profile-password"
                  >
                    New password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="profile-password"
                      className="pl-11"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Optional"
                      {...register('password')}
                    />
                  </div>
                  {errors.password ? (
                    <p className="text-sm text-destructive">
                      {errors.password.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label
                    className="text-sm font-medium"
                    htmlFor="profile-password-confirmation"
                  >
                    Confirm password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="profile-password-confirmation"
                      className="pl-11"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Optional"
                      {...register('password_confirmation')}
                    />
                  </div>
                  {errors.password_confirmation ? (
                    <p className="text-sm text-destructive">
                      {errors.password_confirmation.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <Button type="submit" disabled={isSaving || !isDirty}>
                {isSaving ? 'Saving...' : 'Save changes'}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <section className="space-y-4">
        <h2 className="font-display text-2xl">Published posts</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {profile.posts.length === 0 ? (
            <Card className="border-border/70 bg-card/90 shadow-soft md:col-span-3">
              <CardHeader>
                <CardTitle className="text-2xl">
                  No published posts yet
                </CardTitle>
                <CardDescription>
                  {isOwnProfile
                    ? 'Publish a story from the dashboard and it will appear here.'
                    : 'This author has not published any stories yet.'}
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            profile.posts.map((post) => (
              <PostListCard key={post.id} post={post} />
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export function ProfileRedirectPage() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={`/users/${user.id}`} replace />;
}
