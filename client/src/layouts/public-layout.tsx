import {
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  PenLine,
  UserPlus,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import { appEnv } from "@/lib/env";
import { cn } from "@/lib/utils";

const publicNavigation = [
  { to: "/", label: "Home" },
  { to: "/posts", label: "Posts" },
  { to: "/search", label: "Search" },
];

export function PublicLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const mobileNavOpen = mobileMenuPath === location.pathname;

  useEffect(() => {
    document.body.style.overflow = mobileNavOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileNavOpen]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <Link to="/" className="flex min-w-0 shrink-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft sm:h-11 sm:w-11">
              <Newspaper className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-base leading-none sm:text-lg">
                {appEnv.appName}
              </p>
              <p className="hidden truncate text-xs uppercase tracking-[0.2em] text-muted-foreground sm:block">
                Read & discover
              </p>
            </div>
          </Link>

          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {publicNavigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                    isActive && "bg-muted text-foreground",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />

            {isAuthenticated ? (
              <>
                <Badge variant="soft" className="hidden md:inline-flex">
                  {user?.name}
                </Badge>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="hidden md:inline-flex"
                >
                  <Link to="/admin">
                    Write
                    <PenLine className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="hidden md:inline-flex"
                >
                  <Link to="/admin">
                    Dashboard
                    <LayoutDashboard className="h-4 w-4" />
                  </Link>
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
              </>
            ) : (
              <>
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="hidden md:inline-flex"
                >
                  <Link to="/register">
                    <UserPlus className="h-4 w-4" />
                    Get started
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
                  <Link to="/login">Sign in</Link>
                </Button>
              </>
            )}

            <Button
              type="button"
              variant="outline"
              size="icon"
              className="md:hidden"
              onClick={() =>
                setMobileMenuPath(mobileNavOpen ? null : location.pathname)
              }
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {mobileNavOpen ? (
          <div className="border-t border-border/70 bg-background/95 md:hidden">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6">
              <nav className="grid gap-1">
                {publicNavigation.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      cn(
                        "rounded-2xl px-4 py-3 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              <div className="flex flex-col gap-2 border-t border-border/70 pt-4">
                <ThemeToggle showLabel className="w-full justify-center" />

                {isAuthenticated ? (
                  <>
                    <div className="rounded-2xl border border-border/70 bg-muted/30 px-4 py-3">
                      <p className="text-sm font-medium">{user?.name}</p>
                      <p className="text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                    <Button asChild variant="outline">
                      <Link to="/admin">
                        Creator dashboard
                        <LayoutDashboard className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button variant="ghost" onClick={handleLogout}>
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="outline">
                      <Link to="/login">Sign in</Link>
                    </Button>
                    <Button asChild variant="soft">
                      <Link to="/register">
                        Get started
                        <UserPlus className="h-4 w-4" />
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-border/70 bg-background/70">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 text-sm text-muted-foreground sm:px-6 lg:px-10">
          <p>{appEnv.appName} · Open reading for everyone</p>
        </div>
      </footer>
    </div>
  );
}
