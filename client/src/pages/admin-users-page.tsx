import { Ban, Search, ShieldCheck, Users } from 'lucide-react';
import { useMemo, useState } from 'react';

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
import { useRestrictUser } from '@/hooks/use-admin-resource-mutations';
import { useAdminUsers } from '@/hooks/use-admin-resource-queries';
import { useAuth } from '@/hooks/use-auth';
import { getApiErrorMessage } from '@/services/http';

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [query, setQuery] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const { data: users = [], isLoading, error } = useAdminUsers();
  const restrictUser = useRestrictUser();

  const visibleUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return users.filter((user) => {
      if (normalizedQuery.length === 0) {
        return true;
      }

      return `${user.name} ${user.email} ${user.role}`
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [query, users]);

  const handleToggleRestrict = async (
    userId: number,
    nextRestricted: boolean
  ) => {
    setActionError(null);

    const confirmed = window.confirm(
      nextRestricted
        ? 'Restrict this account? They will be signed out and blocked from logging in.'
        : 'Restore this account so they can sign in again?'
    );

    if (!confirmed) {
      return;
    }

    try {
      await restrictUser.mutateAsync({
        userId,
        isRestricted: nextRestricted,
      });
    } catch (err) {
      setActionError(
        getApiErrorMessage(err, 'Unable to update restriction status.')
      );
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader className="space-y-5 p-8 md:p-10">
          <Badge variant="soft" className="w-fit gap-2">
            <Users className="h-3.5 w-3.5" />
            User moderation
          </Badge>
          <div className="space-y-4">
            <CardTitle className="max-w-3xl text-4xl leading-tight md:text-5xl">
              Restrict accounts that abuse the platform.
            </CardTitle>
            <CardDescription className="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
              Restricted users cannot log in or perform authenticated actions.
              Administrators cannot be restricted.
            </CardDescription>
          </div>
        </CardHeader>
      </Card>

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardContent className="p-6">
          <div className="relative w-full lg:max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-11"
              placeholder="Search users by name, email, or role"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {actionError || error ? (
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardContent className="p-6 text-sm text-destructive">
            {actionError ??
              (error instanceof Error
                ? error.message
                : 'Failed to load users.')}
          </CardContent>
        </Card>
      ) : null}

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="text-2xl">Accounts</CardTitle>
          <CardDescription>Loaded from `GET /api/admin/users`.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="rounded-[12px] border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              Loading users...
            </div>
          ) : null}

          <div className="overflow-x-auto rounded-[12px] border border-border bg-background">
            <table className="min-w-full divide-y divide-border text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visibleUsers.map((user) => {
                  const isSelf = currentUser?.id === user.id;
                  const isAdminRole = user.role === 'admin';
                  const canToggle = !isSelf && !isAdminRole;

                  return (
                    <tr
                      key={user.id}
                      className="align-top transition-colors hover:bg-muted/30"
                    >
                      <td className="px-4 py-4">
                        <p className="font-medium text-foreground">
                          {user.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant="outline" className="capitalize">
                          {user.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-4">
                        <Badge
                          variant={user.is_restricted ? 'warning' : 'success'}
                        >
                          {user.is_restricted ? 'Restricted' : 'Active'}
                        </Badge>
                      </td>
                      <td className="px-4 py-4">
                        {canToggle ? (
                          <Button
                            variant={user.is_restricted ? 'outline' : 'ghost'}
                            size="sm"
                            className={
                              user.is_restricted
                                ? undefined
                                : 'text-destructive hover:text-destructive'
                            }
                            disabled={restrictUser.isPending}
                            onClick={() =>
                              handleToggleRestrict(user.id, !user.is_restricted)
                            }
                          >
                            {user.is_restricted ? (
                              <>
                                <ShieldCheck className="h-4 w-4" />
                                Restore
                              </>
                            ) : (
                              <>
                                <Ban className="h-4 w-4" />
                                Restrict
                              </>
                            )}
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {isSelf
                              ? 'Your account'
                              : 'Protected admin account'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {!isLoading && visibleUsers.length === 0 ? (
            <div className="rounded-[12px] border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              No users match the current search.
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
