import { ArrowRight, LayoutDashboard, Newspaper, Search } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { appEnv } from "@/lib/env";
import { cn } from "@/lib/utils";

const navigation = [
  { to: "/posts", label: "Posts" },
  { to: "/search", label: "Search" },
  { to: "/login", label: "Login" },
];

export function PublicLayout() {
  return (
    <div className="min-h-screen text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
              <Newspaper className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-lg leading-none">
                {appEnv.appName}
              </p>
              <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                public reading experience
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground",
                    isActive && "bg-muted text-foreground",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Badge variant="soft" className="hidden sm:inline-flex">
              Phase 2 shell
            </Badge>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex"
            >
              <Link to="/admin">
                Admin
                <LayoutDashboard className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-border/70 bg-background/70">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-muted-foreground sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <p>
            Built for readers first, with a separate admin surface for content
            work.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild variant="ghost" size="sm">
              <Link to="/search">
                <Search className="h-4 w-4" />
                Search content
              </Link>
            </Button>
            <Button asChild variant="soft" size="sm">
              <Link to="/posts">
                Browse posts
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
