import {
  BarChart3,
  Bookmark,
  FolderTree,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Newspaper,
  Tag,
} from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const adminLinks = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/posts", label: "Posts", icon: Newspaper },
  { to: "/admin/categories", label: "Categories", icon: FolderTree },
  { to: "/admin/tags", label: "Tags", icon: Tag },
  { to: "/admin/comments", label: "Comments", icon: MessageSquare },
  { to: "/admin/likes", label: "Likes", icon: Heart },
];

export function DashboardLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="border-b border-border/70 bg-card/60 lg:min-h-screen lg:border-b-0 lg:border-r">
        <div className="sticky top-0 flex h-full flex-col gap-6 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3 lg:block">
            <Link to="/admin" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-lg leading-none">Admin</p>
                <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                  content operations
                </p>
              </div>
            </Link>

            <Button asChild variant="outline" size="sm" className="lg:hidden">
              <Link to="/">Public site</Link>
            </Button>
          </div>

          <Card className="border-border/70 bg-card/90 p-4 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium">Workspace status</p>
                <p className="text-sm text-muted-foreground">
                  Foundation ready for API integration.
                </p>
              </div>
              <Badge variant="success">Shell live</Badge>
            </div>
          </Card>

          <nav className="flex flex-col gap-1">
            {adminLinks.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/admin"}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                      isActive && "bg-primary/10 text-primary",
                    )
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-auto rounded-3xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">Next workstream</p>
            <p className="mt-1">
              Phase 4 is now ready to expand into the remaining CRUD screens.
            </p>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="border-b border-border/70 bg-background/80 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">
                Dashboard shell
              </p>
              <h1 className="font-display text-2xl">Content control center</h1>
            </div>

            <div className="flex items-center gap-3">
              <Button asChild variant="outline" size="sm">
                <Link to="/">Public site</Link>
              </Button>
              <Button asChild variant="soft" size="sm">
                <Link to="/admin/posts">
                  <Bookmark className="h-4 w-4" />
                  Manage posts
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
