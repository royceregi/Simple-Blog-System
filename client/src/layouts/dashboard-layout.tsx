import {
  BarChart3,
  FolderTree,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Newspaper,
  Shield,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { useAuth } from '@/hooks/use-auth';
import { appEnv } from '@/lib/env';
import { isAdmin } from '@/lib/roles';
import { cn } from '@/lib/utils';

const workspaceLinks = [
  {
    to: '/dashboard',
    label: 'Overview',
    icon: LayoutDashboard,
    access: 'all' as const,
  },
  {
    to: '/dashboard/posts',
    label: 'My posts',
    icon: Newspaper,
    access: 'all' as const,
  },
  {
    to: '/dashboard/moderation/posts',
    label: 'All posts',
    icon: Shield,
    access: 'admin' as const,
  },
  {
    to: '/dashboard/comments',
    label: 'Comments',
    icon: MessageSquare,
    access: 'admin' as const,
  },
  {
    to: '/dashboard/users',
    label: 'Users',
    icon: Users,
    access: 'admin' as const,
  },
  {
    to: '/dashboard/categories',
    label: 'Categories',
    icon: FolderTree,
    access: 'admin' as const,
  },
  {
    to: '/dashboard/tags',
    label: 'Tags',
    icon: Tag,
    access: 'admin' as const,
  },
  {
    to: '/dashboard/likes',
    label: 'Likes',
    icon: Heart,
    access: 'admin' as const,
  },
];

function getPageTitle(pathname: string) {
  const match = workspaceLinks.find((item) =>
    item.to === '/dashboard'
      ? pathname === '/dashboard'
      : pathname.startsWith(item.to)
  );

  return match?.label ?? 'Workspace';
}

export function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const mobileNavOpen = mobileMenuPath === location.pathname;

  const pageTitle = getPageTitle(location.pathname);
  const visibleLinks = workspaceLinks.filter((item) => {
    if (item.access === 'all') {
      return true;
    }

    return isAdmin(user?.role);
  });

  useEffect(() => {
    document.body.style.overflow = mobileNavOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileNavOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background text-foreground lg:flex">
      {mobileNavOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm lg:hidden"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuPath(null)}
        />
      ) : null}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[min(100vw-3rem,18rem)] flex-col border-r border-border/70 bg-card/95 shadow-soft backdrop-blur-xl transition-transform duration-300 lg:static lg:z-auto lg:w-72 lg:shrink-0 lg:translate-x-0 lg:shadow-none',
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-5 sm:px-5">
          <Link
            to="/dashboard"
            className="flex min-w-0 items-center gap-3"
            onClick={() => setMobileMenuPath(null)}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-lg leading-none">
                {appEnv.appName}
              </p>
              <p className="truncate text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Creator workspace
              </p>
            </div>
          </Link>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileMenuPath(null)}
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 sm:px-4">
          {visibleLinks.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                onClick={() => setMobileMenuPath(null)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-soft'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-border/70 p-4 sm:p-5">
          <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {user?.name ?? 'Signed in user'}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user?.email ?? 'Authenticated session'}
                </p>
              </div>
              <Badge variant="success" className="shrink-0 capitalize">
                {user?.role ?? 'user'}
              </Badge>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button asChild variant="outline" size="sm">
                <Link to={user ? `/users/${user.id}` : '/posts'}>Profile</Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="shrink-0 lg:hidden"
                onClick={() => setMobileMenuPath(location.pathname)}
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </Button>

              <div className="min-w-0">
                <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                  {appEnv.appName} workspace
                </p>
                <h1 className="truncate font-display text-xl sm:text-2xl">
                  {pageTitle}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <ThemeToggle />
              <Button
                asChild
                variant="outline"
                size="sm"
                className="hidden md:inline-flex"
              >
                <Link to="/posts">Public site</Link>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="hidden md:inline-flex"
                onClick={handleLogout}
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
