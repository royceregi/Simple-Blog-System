import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  CalendarDays,
  Globe,
  Lock,
  Mail,
  MapPin,
  Newspaper,
  PenLine,
  Save,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

import { MarkdownBody } from '@/components/markdown-body';
import { MarkdownEditor } from '@/components/markdown-editor';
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
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';
import { usePublicUser } from '@/hooks/use-blog-queries';
import { cn } from '@/lib/utils';
import { blogApi } from '@/services/blog-api';
import { getApiErrorMessage } from '@/services/http';

const profileSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters.'),
    username: z
      .string()
      .regex(/^[a-zA-Z0-9_-]*$/, 'Use letters, numbers, underscores, or dashes.')
      .optional(),
    email: z.string().email('Enter a valid email address.'),
    bio: z.string().max(500, 'Bio must be 500 characters or fewer.').optional(),
    website: z.string().url('Enter a valid URL.').or(z.literal('')).optional(),
    location: z.string().max(120).optional(),
    avatarUrl: z.string().url('Enter a valid URL.').or(z.literal('')).optional(),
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
  const navigate = useNavigate();
  const { userId = '' } = useParams();
  const queryClient = useQueryClient();
  const { user: authUser, isAuthenticated, setUser, logout } = useAuth();
  const { data: profile, isLoading, isError } = usePublicUser(userId);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [isEditingReadme, setIsEditingReadme] = useState(false);
  const [readmeDraft, setReadmeDraft] = useState('');
  const [isSavingReadme, setIsSavingReadme] = useState(false);
  const [readmeError, setReadmeError] = useState<string | null>(null);
  const [followedAuthors, setFollowedAuthors] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('sbs_followed_authors');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const isOwnProfile = isAuthenticated && authUser?.id === profile?.id;
  const isFollowingAuthor = Boolean(
    profile?.name && followedAuthors.includes(profile.name)
  );

  const handleToggleFollow = () => {
    if (!profile?.name) return;
    setFollowedAuthors((prev) => {
      const next = prev.includes(profile.name)
        ? prev.filter((name) => name !== profile.name)
        : [...prev, profile.name];
      try {
        localStorage.setItem('sbs_followed_authors', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const handleStartEditReadme = () => {
    setReadmeError(null);
    setReadmeDraft(
      profile?.readme ??
        `## Hi there 👋\n\nI'm **${profile?.name ?? 'an author'}** on Loreva. Here's a little bit about what I write and research.`
    );
    setIsEditingReadme(true);
  };

  const handleSaveReadme = async () => {
    if (!profile) return;
    setReadmeError(null);
    setIsSavingReadme(true);
    try {
      const updated = await blogApi.updateUserProfile(profile.id, {
        readme: readmeDraft.trim() ? readmeDraft : null,
      });
      queryClient.setQueryData(['public', 'user', String(profile.id)], updated);
      queryClient.setQueryData(['public', 'user', profile.id], updated);
      setIsEditingReadme(false);
    } catch (error) {
      setReadmeError(getApiErrorMessage(error, 'Unable to save README.'));
    } finally {
      setIsSavingReadme(false);
    }
  };

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      username: '',
      email: '',
      bio: '',
      website: '',
      location: '',
      avatarUrl: '',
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
      username: profile.username ?? '',
      email: profile.email ?? '',
      bio: profile.bio ?? '',
      website: profile.website ?? '',
      location: profile.location ?? '',
      avatarUrl: profile.avatarUrl ?? '',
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
        username: values.username?.trim() || null,
        email: values.email,
        bio: values.bio?.trim() || null,
        website: values.website?.trim() || null,
        location: values.location?.trim() || null,
        avatar_url: values.avatarUrl?.trim() || null,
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
          username: updated.username,
          email: updated.email,
          role: updated.role,
          avatar_url: updated.avatarUrl,
        });
      }

      reset({
        name: updated.name,
        username: updated.username ?? '',
        email: updated.email ?? '',
        bio: updated.bio ?? '',
        website: updated.website ?? '',
        location: updated.location ?? '',
        avatarUrl: updated.avatarUrl ?? '',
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

  const handleAvatarUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
    setErrorMessage(null);
    try {
      const uploaded = await blogApi.uploadImage(file);
      setValue('avatarUrl', uploaded.url, { shouldDirty: true, shouldValidate: true });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Unable to upload avatar.'));
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!profile) return;
    setIsDeletingAccount(true);
    try {
      await blogApi.deleteUserAccount(profile.id);
      await logout();
      navigate('/', { replace: true });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Unable to delete account.'));
      setDeleteDialogOpen(false);
    } finally {
      setIsDeletingAccount(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="space-y-4">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-14 w-72 rounded-[12px]" />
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
                <Skeleton className="h-8 w-4/5 rounded-[12px]" />
                <Skeleton className="h-16 w-full rounded-[12px]" />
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

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-center justify-between gap-6 rounded-[12px] bg-[#F8F3EA] p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] sm:p-10 dark:border dark:border-white/[0.06] dark:bg-[#181715]">
        <div className="flex flex-1 items-center gap-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1E3A2F] font-mono text-lg font-semibold text-white sm:h-20 sm:w-20">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="h-full w-full object-cover"
              />
            ) : (
              initials || 'AU'
            )}
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="soft" className="w-fit">
                {isOwnProfile ? 'Your profile' : 'Author profile'}
              </Badge>
              {profile.username ? (
                <Badge variant="outline" className="font-mono">
                  @{profile.username}
                </Badge>
              ) : null}
              {profile.role ? (
                <Badge variant="outline" className="capitalize">
                  {profile.role}
                </Badge>
              ) : null}
            </div>
            <h1 className="font-display text-3xl leading-tight text-[#07241A] sm:text-4xl md:text-5xl dark:text-[#F3EFEA]">
              {profile.name}
            </h1>
            {profile.bio ? (
              <p className="max-w-2xl text-sm leading-6 text-[#424844] dark:text-[#B4B0A7]">
                {profile.bio}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-[#424844] dark:text-[#B4B0A7]">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" />
                Joined {formatJoinedDate(profile.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Newspaper className="h-3.5 w-3.5" />
                {profile.postsCount}{' '}
                {profile.postsCount === 1 ? 'published article' : 'published articles'}
              </span>
              {profile.location ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {profile.location}
                </span>
              ) : null}
              {profile.website ? (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-primary hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" />
                  Website
                </a>
              ) : null}
            </div>
          </div>
        </div>

        {!isOwnProfile ? (
          <button
            type="button"
            onClick={handleToggleFollow}
            aria-pressed={isFollowingAuthor}
            className={cn(
              'inline-flex h-9 shrink-0 items-center justify-center rounded-[8px] px-5 font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] transition-opacity hover:opacity-90',
              isFollowingAuthor
                ? 'bg-[#CAEADA] text-[#032017] dark:bg-[#27392F] dark:text-[#E8EFEA]'
                : 'bg-[#07241A] text-white dark:bg-[#AECEBE] dark:text-[#121110]'
            )}
          >
            {isFollowingAuthor ? 'Following' : 'Follow'}
          </button>
        ) : null}
      </section>

      {profile.readme || isOwnProfile ? (
        <section
          aria-label="Profile README"
          className="overflow-hidden rounded-[12px] border border-[#EAE5DE] bg-white shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border-[#262422] dark:bg-[#181715]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE5DE]/80 bg-[#F8F3EA]/70 px-5 py-3 dark:border-[#262422] dark:bg-[#1E1C19]">
            <div className="flex items-center gap-2 font-mono text-xs text-[#424844] dark:text-[#B4B0A7]">
              <BookOpen className="h-4 w-4 text-[#07241A] dark:text-[#AECEBE]" />
              <span>
                {profile.name} /{' '}
                <strong className="font-semibold text-[#07241A] dark:text-[#F3EFEA]">
                  README.md
                </strong>
              </span>
            </div>

            {isOwnProfile && !isEditingReadme ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleStartEditReadme}
              >
                <PenLine className="h-3.5 w-3.5" />
                {profile.readme ? 'Edit README' : 'Add README'}
              </Button>
            ) : null}
          </div>

          <div className="p-5 sm:p-6">
            {isEditingReadme ? (
              <div className="space-y-4">
                {readmeError ? (
                  <div className="rounded-[8px] border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
                    {readmeError}
                  </div>
                ) : null}
                <MarkdownEditor
                  value={readmeDraft}
                  onChange={setReadmeDraft}
                  defaultMode="split"
                  placeholder="Write your GitHub-style profile README in Markdown..."
                />
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isSavingReadme}
                    onClick={() => setIsEditingReadme(false)}
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={isSavingReadme}
                    onClick={handleSaveReadme}
                  >
                    <Save className="h-3.5 w-3.5" />
                    {isSavingReadme ? 'Saving...' : 'Save README'}
                  </Button>
                </div>
              </div>
            ) : profile.readme ? (
              <MarkdownBody content={profile.readme} />
            ) : (
              <p className="text-sm text-muted-foreground">
                Add a <code className="font-mono">README.md</code> to introduce
                yourself, share your interests, and highlight what you write
                about.
              </p>
            )}
          </div>
        </section>
      ) : null}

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
                <div className="rounded-[12px] border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {errorMessage}
                </div>
              ) : null}
              {successMessage ? (
                <div className="rounded-[12px] border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary">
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
                    htmlFor="profile-username"
                  >
                    Username
                  </label>
                  <Input
                    id="profile-username"
                    placeholder="janedoe"
                    {...register('username')}
                  />
                  {errors.username ? (
                    <p className="text-sm text-destructive">
                      {errors.username.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label
                    className="text-sm font-medium"
                    htmlFor="profile-location"
                  >
                    Location
                  </label>
                  <Input
                    id="profile-location"
                    placeholder="City, Country"
                    {...register('location')}
                  />
                </div>

                <div className="space-y-2">
                  <label
                    className="text-sm font-medium"
                    htmlFor="profile-website"
                  >
                    Website
                  </label>
                  <Input
                    id="profile-website"
                    placeholder="https://example.com"
                    {...register('website')}
                  />
                  {errors.website ? (
                    <p className="text-sm text-destructive">
                      {errors.website.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label
                    className="text-sm font-medium"
                    htmlFor="profile-avatar"
                  >
                    Avatar URL or upload
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="profile-avatar"
                      placeholder="https://example.com/avatar.jpg"
                      {...register('avatarUrl')}
                    />
                    <label className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] border border-border bg-background px-3 text-xs font-medium hover:bg-muted">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{isUploadingAvatar ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        disabled={isUploadingAvatar}
                        onChange={handleAvatarUpload}
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium" htmlFor="profile-bio">
                    Short bio
                  </label>
                  <Input
                    id="profile-bio"
                    placeholder="A short line about what you write and research..."
                    {...register('bio')}
                  />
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

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button type="submit" disabled={isSaving || !isDirty}>
                  {isSaving ? 'Saving...' : 'Save changes'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setDeleteDialogOpen(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete account
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete your account?"
        description="This will permanently delete your account, profile, and articles. This action cannot be undone."
        confirmLabel="Delete account"
        destructive
        isPending={isDeletingAccount}
        onConfirm={handleDeleteAccount}
        onCancel={() => setDeleteDialogOpen(false)}
      />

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

  // Navigate to profile page
  return <Navigate to={`/users/${user.id}`} replace />;
}
