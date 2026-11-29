import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bookmark,
  CheckCircle2,
  Flag,
  MessageSquare,
  Save,
  Settings,
  Trash2,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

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
import { blogApi } from '@/services/blog-api';
import { getApiErrorMessage } from '@/services/http';

export function MyBookmarksPage() {
  const queryClient = useQueryClient();
  const { data: bookmarks = [], isLoading } = useQuery({
    queryKey: ['my-bookmarks'],
    queryFn: blogApi.getMyBookmarks,
  });

  const removeMutation = useMutation({
    mutationFn: (postId: number) => blogApi.removeBookmark(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookmarks'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="soft" className="w-fit gap-1.5">
          <Bookmark className="h-3.5 w-3.5" />
          Reading list
        </Badge>
        <h1 className="font-display text-3xl sm:text-4xl">My Bookmarks</h1>
        <p className="text-sm text-muted-foreground">
          Saved articles synced with your account.
        </p>
      </div>

      {isLoading ? (
        <div className="rounded-[12px] border border-dashed border-border p-6 text-sm text-muted-foreground">
          Loading saved articles...
        </div>
      ) : bookmarks.length === 0 ? (
        <Card className="border-border/80 bg-card shadow-soft">
          <CardHeader>
            <CardTitle>No saved articles yet</CardTitle>
            <CardDescription>
              Bookmark any article while reading and it will appear here.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bookmarks.map((post) => (
            <div key={post.id} className="space-y-2">
              <PostListCard post={post} />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                disabled={removeMutation.isPending}
                onClick={() => removeMutation.mutate(post.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove bookmark
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MyCommentsPage() {
  const queryClient = useQueryClient();
  const { data: comments = [], isLoading } = useQuery({
    queryKey: ['my-comments'],
    queryFn: blogApi.getMyComments,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => blogApi.deleteComment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-comments'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="soft" className="w-fit gap-1.5">
          <MessageSquare className="h-3.5 w-3.5" />
          Discussions
        </Badge>
        <h1 className="font-display text-3xl sm:text-4xl">My Comments</h1>
        <p className="text-sm text-muted-foreground">
          Manage comments you have posted across articles.
        </p>
      </div>

      {isLoading ? (
        <div className="rounded-[12px] border border-dashed border-border p-6 text-sm text-muted-foreground">
          Loading your comments...
        </div>
      ) : comments.length === 0 ? (
        <Card className="border-border/80 bg-card shadow-soft">
          <CardHeader>
            <CardTitle>No comments yet</CardTitle>
            <CardDescription>
              Your comments on published articles will appear here.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <Card key={comment.id} className="border-border/80 bg-card shadow-soft">
              <CardContent className="flex flex-wrap items-start justify-between gap-4 p-5">
                <div className="space-y-1.5">
                  <Link
                    to={`/posts/${comment.post_id}`}
                    className="font-display text-lg font-medium text-primary hover:underline"
                  >
                    {comment.post?.title ?? `Post #${comment.post_id}`}
                  </Link>
                  <p className="text-sm text-foreground">{comment.content}</p>
                  {comment.created_at ? (
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {new Date(comment.created_at).toLocaleString()}
                    </p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(comment.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminReportsPage() {
  const queryClient = useQueryClient();
  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['admin-reports'],
    queryFn: blogApi.getAdminReports,
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number;
      status: 'open' | 'resolved' | 'dismissed';
    }) => blogApi.updateAdminReport(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="soft" className="w-fit gap-1.5">
          <Flag className="h-3.5 w-3.5" />
          Moderation
        </Badge>
        <h1 className="font-display text-3xl sm:text-4xl">Content Reports</h1>
        <p className="text-sm text-muted-foreground">
          Review and resolve article reports submitted by readers.
        </p>
      </div>

      {isLoading ? (
        <div className="rounded-[12px] border border-dashed border-border p-6 text-sm text-muted-foreground">
          Loading reports...
        </div>
      ) : reports.length === 0 ? (
        <Card className="border-border/80 bg-card shadow-soft">
          <CardHeader>
            <CardTitle>No reports in queue</CardTitle>
            <CardDescription>
              Reported articles will appear here for review.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <Card key={report.id} className="border-border/80 bg-card shadow-soft">
              <CardContent className="flex flex-wrap items-start justify-between gap-4 p-5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        report.status === 'resolved'
                          ? 'published'
                          : report.status === 'dismissed'
                            ? 'outline'
                            : 'draft'
                      }
                    >
                      {report.status}
                    </Badge>
                    <Link
                      to={`/posts/${report.post_id}`}
                      className="font-display text-lg font-medium hover:underline"
                    >
                      {report.post?.title ?? `Post #${report.post_id}`}
                    </Link>
                  </div>
                  <p className="text-sm text-foreground">{report.reason}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    Reported by {report.user?.name ?? `User #${report.user_id}`}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={updateMutation.isPending}
                    onClick={() =>
                      updateMutation.mutate({
                        id: report.id,
                        status: 'dismissed',
                      })
                    }
                  >
                    Dismiss
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={updateMutation.isPending}
                    onClick={() =>
                      updateMutation.mutate({
                        id: report.id,
                        status: 'resolved',
                      })
                    }
                  >
                    Mark resolved
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminSettingsPage() {
  const { data: settings } = useQuery({
    queryKey: ['system-settings'],
    queryFn: blogApi.getSettings,
  });

  const [siteNameDraft, setSiteNameDraft] = useState<string | null>(null);
  const [siteTaglineDraft, setSiteTaglineDraft] = useState<string | null>(null);
  const [allowRegistrationDraft, setAllowRegistrationDraft] = useState<
    boolean | null
  >(null);
  const [defaultCommentsDraft, setDefaultCommentsDraft] = useState<
    boolean | null
  >(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const siteName = siteNameDraft ?? settings?.site_name ?? 'Loreva';
  const siteTagline =
    siteTaglineDraft ?? settings?.site_tagline ?? 'Where knowledge lives.';
  const allowRegistration =
    allowRegistrationDraft ?? (settings?.allow_registration ?? '1') === '1';
  const defaultCommentsEnabled =
    defaultCommentsDraft ??
    (settings?.default_comments_enabled ?? '1') === '1';

  const saveMutation = useMutation({
    mutationFn: () =>
      blogApi.updateAdminSettings({
        site_name: siteName,
        site_tagline: siteTagline,
        allow_registration: allowRegistration,
        default_comments_enabled: defaultCommentsEnabled,
      }),
    onSuccess: () => {
      setErrorMessage(null);
      setSavedNotice('Settings saved.');
    },
    onError: (err) => {
      setSavedNotice(null);
      setErrorMessage(getApiErrorMessage(err, 'Unable to save settings.'));
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    saveMutation.mutate();
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-2">
        <Badge variant="soft" className="w-fit gap-1.5">
          <Settings className="h-3.5 w-3.5" />
          Administration
        </Badge>
        <h1 className="font-display text-3xl sm:text-4xl">Website Settings</h1>
        <p className="text-sm text-muted-foreground">
          Configure global platform branding and defaults.
        </p>
      </div>

      <Card className="border-border/80 bg-card shadow-soft">
        <CardContent className="p-6">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {errorMessage ? (
              <div className="rounded-[12px] border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {errorMessage}
              </div>
            ) : null}
            {savedNotice ? (
              <div className="flex items-center gap-2 rounded-[12px] border border-primary/30 bg-accent/60 px-4 py-3 text-sm text-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <span>{savedNotice}</span>
              </div>
            ) : null}

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="site-name">
                Site name
              </label>
              <Input
                id="site-name"
                value={siteName}
                onChange={(event) => setSiteNameDraft(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="site-tagline">
                Site tagline
              </label>
              <Input
                id="site-tagline"
                value={siteTagline}
                onChange={(event) => setSiteTaglineDraft(event.target.value)}
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border accent-primary"
                checked={allowRegistration}
                onChange={(event) =>
                  setAllowRegistrationDraft(event.target.checked)
                }
              />
              <span>Allow new user registrations</span>
            </label>

            <label className="flex items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border accent-primary"
                checked={defaultCommentsEnabled}
                onChange={(event) =>
                  setDefaultCommentsDraft(event.target.checked)
                }
              />
              <span>Enable comments by default on new articles</span>
            </label>

            <Button type="submit" disabled={saveMutation.isPending}>
              <Save className="h-4 w-4" />
              {saveMutation.isPending ? 'Saving...' : 'Save settings'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
