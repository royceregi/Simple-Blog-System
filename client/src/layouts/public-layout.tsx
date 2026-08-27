import {
  BookMarked,
  LayoutDashboard,
  LogIn,
  LogOut,
  PenLine,
  Search,
} from 'lucide-react';
import { Link, Outlet, useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { useAuth } from '@/hooks/use-auth';
import { appEnv } from '@/lib/env';

export function PublicLayout() {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft sm:h-11 sm:w-11">
              <BookMarked className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-base leading-none sm:text-lg">
                {appEnv.appName}
              </p>
              <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">
                Where knowledge lives.
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button asChild variant="ghost" size="icon" aria-label="Search">
              <Link to="/search">
                <Search className="h-4 w-4" />
              </Link>
            </Button>

            <ThemeToggle iconOnly />

            {isAuthenticated ? (
              <>
                <Button
                  asChild
                  variant="ghost"
                  size="icon"
                  aria-label="Dashboard"
                >
                  <Link to="/dashboard">
                    <LayoutDashboard className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handleLogout}
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button asChild variant="ghost" size="icon" aria-label="Sign in">
                <Link to="/login">
                  <LogIn className="h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-border/70 bg-background/70">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 text-sm text-muted-foreground sm:px-6 lg:px-10">
          <p>{appEnv.appTagline}</p>
        </div>
      </footer>

      {isAuthenticated ? (
        <Button
          asChild
          size="lg"
          className="fixed bottom-5 right-5 z-50 h-14 gap-2 rounded-full px-5 shadow-lg sm:bottom-6 sm:right-6"
        >
          <Link to="/dashboard/posts/new" aria-label="Write">
            <PenLine className="h-5 w-5" />
            <span className="pr-0.5">Write</span>
          </Link>
        </Button>
      ) : null}
    </div>
  );
}
