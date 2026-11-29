import {
  Bookmark,
  Flag,
  FolderTree,
  Heart,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Newspaper,
  PenLine,
  Settings,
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
} from 'react-router-dom';

import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { appEnv } from '@/lib/env';
import { isAdmin } from '@/lib/roles';
import { cn } from '@/lib/utils';

const workspaceLinks = [
  {
    to: '/dashboard',
    label: 'Overview',
    icon: LayoutDashboard,
  },
  {
    to: '/dashboard/posts',
    label: 'My posts',
    icon: Newspaper,
  },
  {
    to: '/dashboard/bookmarks',
    label: 'Bookmarks',
    icon: Bookmark,
  },
  {
    to: '/dashboard/my-comments',
    label: 'My comments',
    icon: MessageSquare,
  },
];

const governanceLinks = [
  {
    to: '/dashboard/moderation/posts',
    label: 'All posts',
    icon: Shield,
  },
  {
    to: '/dashboard/reports',
    label: 'Reports',
    icon: Flag,
  },
  {
    to: '/dashboard/comments',
    label: 'Comments',
    icon: MessageSquare,
  },
  {
    to: '/dashboard/users',
    label: 'Users',
    icon: Users,
  },
  {
    to: '/dashboard/categories',
    label: 'Categories',
    icon: FolderTree,
  },
  {
    to: '/dashboard/tags',
    label: 'Tags',
    icon: Tag,
  },
  {
    to: '/dashboard/likes',
    label: 'Likes',
    icon: Heart,
  },
  {
    to: '/dashboard/settings',
    label: 'Settings',
    icon: Settings,
  },
];

const sectionHeaderClass =
  'px-1 pb-1 font-mono text-[11px] font-medium uppercase leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]';

const navItemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex h-9 w-full items-center gap-2 rounded-lg px-2 text-[13px] font-normal leading-5 transition-colors',
    isActive
      ? 'bg-[#1E3A2F] text-[#86A496]'
      : 'text-[#424844] hover:bg-[#07241A]/[0.05] dark:text-[#B4B0A7] dark:hover:bg-white/[0.06]'
  );

export function DashboardLayout() {
  const location = useLocation();
  const { user } = useAuth();
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const mobileNavOpen = mobileMenuPath === location.pathname;

  const admin = isAdmin(user?.role);

  useEffect(() => {
    document.body.style.overflow = mobileNavOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileNavOpen]);

  const renderNavLink = (item: {
    to: string;
    label: string;
    icon: typeof LayoutDashboard;
  }) => {
    const Icon = item.icon;

    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === '/dashboard'}
        onClick={() => setMobileMenuPath(null)}
        className={({ isActive }) => navItemClass({ isActive })}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {item.label}
      </NavLink>
    );
  };

  return (
    <div className="min-h-screen bg-[#FEF9F0] text-foreground dark:bg-[#121110]">
      {mobileNavOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm lg:hidden"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuPath(null)}
        />
      ) : null}

      <SiteHeader
        leftSlot={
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
        }
      />

      <div className="flex flex-col lg:flex-row">
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 flex w-[min(100vw-3rem,18rem)] flex-col justify-between overflow-y-auto border-r border-border/60 bg-[#F8F3EA] px-4 py-6 shadow-[0_1px_8px_rgba(0,0,0,0.03)] transition-transform duration-300 dark:bg-[#1E1C19] lg:sticky lg:top-[80px] lg:z-10 lg:h-[calc(100vh-80px)] lg:w-72 lg:shrink-0 lg:translate-x-0 lg:self-start',
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          )}
        >
          <div className="flex w-full flex-col gap-6">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="-mr-2 -mt-2 h-8 w-8 self-end lg:hidden"
              onClick={() => setMobileMenuPath(null)}
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </Button>

            <Link
              to="/dashboard/posts/new"
              onClick={() => setMobileMenuPath(null)}
              className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#07241A] px-4 py-2.5 text-xs font-semibold uppercase leading-4 tracking-[0.3px] text-white shadow-[0_4px_12px_rgba(7,36,26,0.12)] transition-opacity hover:opacity-90"
            >
              <PenLine className="h-3.5 w-3.5" />
              New Article
            </Link>

            <section className="flex flex-col gap-1">
              <p className={sectionHeaderClass}>Workspace</p>
              <nav className="flex flex-col gap-1">
                {workspaceLinks.map(renderNavLink)}
              </nav>
            </section>

            {admin ? (
              <section className="flex flex-col gap-1">
                <p className={sectionHeaderClass}>Editorial Governance</p>
                <nav className="flex flex-col gap-1">
                  {governanceLinks.map(renderNavLink)}
                </nav>
              </section>
            ) : null}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#C1C8C3]/30 px-1 pt-4 font-mono text-[11px] font-medium leading-4 tracking-[0.55px]">
            <span className="text-[#424844] dark:text-[#B4B0A7]">
              {appEnv.appName} · Edition 01
            </span>
            <span className="text-[#07241A] dark:text-[#AECEBE]">
              Operational
            </span>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
