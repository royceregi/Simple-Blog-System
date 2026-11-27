import { Bookmark, Moon, Search, Sun } from 'lucide-react';
import { type FormEvent, type ReactNode, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { ProfileDropdown } from '@/components/profile-dropdown';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { appEnv } from '@/lib/env';
import { cn } from '@/lib/utils';

const inkText = 'text-[#07241A] dark:text-[#F3EFEA]';
const mutedText = 'text-[#424844] dark:text-[#B4B0A7]';

interface SiteHeaderProps {
  leftSlot?: ReactNode;
}

/** Shared sticky top navigation bar used across public and workspace layouts. */
export function SiteHeader({ leftSlot }: SiteHeaderProps) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  return (
    <header className="sticky top-0 z-20 h-[80px] w-full bg-[#FEF9F0]/85 shadow-[0px_1px_8px_rgba(44,38,30,0.04)] backdrop-blur-[24px] dark:border-b dark:border-white/[0.06] dark:bg-[#121110]/85 dark:shadow-none">
      <div className="mx-auto flex h-full w-full max-w-[1680px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
        <div className="flex shrink-0 items-center gap-3">
          {leftSlot}
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#1E3A2F] shadow-[0px_1px_2px_rgba(0,0,0,0.05)]">
              <Bookmark
                className="h-[15px] w-[12px] text-white"
                strokeWidth={2}
              />
            </span>
            <span className="flex flex-col items-start">
              <span className="whitespace-nowrap font-display text-[26px] font-medium leading-[26px] tracking-[-0.65px] text-[#07241A] dark:text-[#F3EFEA]">
                {appEnv.appName}
              </span>
              <span className="whitespace-nowrap font-mono text-[11px] font-medium uppercase leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
                WHERE KNOWLEDGE LIVES.
              </span>
            </span>
          </Link>
        </div>

        <form
          role="search"
          onSubmit={handleSearch}
          className="relative mx-4 hidden max-w-[448px] flex-1 lg:block"
        >
          <Search className="pointer-events-none absolute left-[18px] top-1/2 h-[13.5px] w-[13.5px] -translate-y-1/2 text-[#727974] dark:text-[#B4B0A7]" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search manuscripts, folios, or topics..."
            className="h-[40px] w-full rounded-full border-0 bg-[#F3EDE4] py-[12px] pl-[40px] pr-[16px] font-sans text-[13px] font-normal leading-4 text-[#07241A] placeholder:text-[#727974] focus:outline-none focus:ring-2 focus:ring-[#07241A]/20 dark:bg-[#1E1C19] dark:text-[#F3EFEA] dark:placeholder:text-[#B4B0A7] dark:focus:ring-[#AECEBE]/30"
          />
        </form>

        <div className="flex shrink-0 items-center gap-6">
          <nav className="hidden items-center gap-6 sm:flex">
            <NavLink
              to="/posts"
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap font-sans transition-colors',
                  isActive
                    ? cn('text-[16px] font-semibold leading-6', inkText)
                    : cn(
                        'text-[13px] font-normal leading-5 hover:text-[#07241A] dark:hover:text-[#F3EFEA]',
                        mutedText
                      )
                )
              }
            >
              Explore
            </NavLink>
            {isAuthenticated ? (
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap font-sans transition-colors',
                    isActive
                      ? cn('text-[16px] font-semibold leading-6', inkText)
                      : cn(
                          'text-[13px] font-normal leading-5 hover:text-[#07241A] dark:hover:text-[#F3EFEA]',
                          mutedText
                        )
                  )
                }
              >
                Workspace
              </NavLink>
            ) : null}
          </nav>

          <div className="flex items-center gap-4">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Search"
            >
              <Link to="/search">
                <Search className="h-4 w-4" />
              </Link>
            </Button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3EDE4] text-[#424844] transition-colors hover:bg-[#EAE2D6] dark:bg-[#1E1C19] dark:text-[#B4B0A7] dark:hover:bg-[#2A2723]"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-[17.5px] w-[17.5px]" />
              ) : (
                <Moon className="h-[17.5px] w-[17.5px]" />
              )}
            </button>

            {isAuthenticated ? (
              <ProfileDropdown />
            ) : (
              <>
                <Link
                  to="/login"
                  className="whitespace-nowrap px-2 py-1 font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] text-[#424844] transition-colors hover:text-[#07241A] dark:text-[#B4B0A7] dark:hover:text-[#F3EFEA]"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded-[8px] bg-[#07241A] px-4 py-2 font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] text-white shadow-[0px_2px_8px_-2px_rgba(44,38,30,0.08)] transition-opacity hover:opacity-90 dark:bg-[#AECEBE] dark:text-[#121110]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
