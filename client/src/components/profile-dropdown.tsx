import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  PenLine,
  Settings,
  User as UserIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

/**
 * Interactive profile menu in the top navigation bar.
 * Supports toggle, click-outside, Escape-to-close, and route-change auto-close.
 */
export function ProfileDropdown() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const open = openedPath === location.pathname;
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenedPath(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenedPath(null);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (!isAuthenticated || !user) {
    return null;
  }

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const goTo = (path: string) => {
    setOpenedPath(null);
    navigate(path);
  };

  const handleLogout = async () => {
    setOpenedPath(null);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() =>
          setOpenedPath((prev) =>
            prev === location.pathname ? null : location.pathname
          )
        }
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="User menu"
        className={cn(
          'flex items-center gap-2.5 rounded-full py-1 pl-2.5 pr-1.5 transition-colors hover:bg-[#F3EDE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07241A]/30 dark:hover:bg-[#1E1C19] dark:focus-visible:ring-[#AECEBE]/40',
          open && 'bg-[#F3EDE4] dark:bg-[#1E1C19]'
        )}
      >
        <span className="hidden flex-col items-end text-right sm:flex">
          <span className="max-w-[140px] truncate whitespace-nowrap text-xs font-semibold leading-[15px] tracking-[0.24px] text-[#1D1C16] dark:text-[#F3EFEA]">
            {user.name}
          </span>
          <span className="whitespace-nowrap font-mono text-[10px] font-medium capitalize leading-3.5 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
            {user.role ?? 'Member'}
          </span>
        </span>

        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#07241A] font-mono text-[11px] font-semibold text-white dark:bg-[#AECEBE] dark:text-[#121110]">
          {initials || <UserIcon className="h-3.5 w-3.5" />}
        </span>

        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 text-[#424844] transition-transform duration-200 dark:text-[#B4B0A7]',
            open && 'rotate-180'
          )}
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Account options"
          className="absolute right-0 z-50 mt-2 w-60 origin-top-right rounded-[12px] border border-[#EAE5DE] bg-white p-1.5 shadow-[0_12px_32px_-4px_rgba(30,26,20,0.12),0_4px_12px_-2px_rgba(30,26,20,0.06)] dark:border-[#262422] dark:bg-[#181715]"
        >
          <div className="border-b border-[#EAE5DE]/70 px-3 py-2.5 dark:border-[#262422]">
            <p className="truncate font-sans text-sm font-semibold text-[#1D1C16] dark:text-[#F3EFEA]">
              {user.name}
            </p>
            {user.email ? (
              <p className="truncate font-mono text-[11px] text-[#727974] dark:text-[#B4B0A7]">
                {user.email}
              </p>
            ) : null}
          </div>

          <div className="py-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => goTo(`/users/${user.id}`)}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-sans text-[13px] font-medium text-[#1D1C16] transition-colors hover:bg-[#F3EDE4] dark:text-[#F3EFEA] dark:hover:bg-[#262422]"
            >
              <UserIcon className="h-4 w-4 text-[#424844] dark:text-[#B4B0A7]" />
              <span>Public Profile</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => goTo('/dashboard')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-sans text-[13px] font-medium text-[#1D1C16] transition-colors hover:bg-[#F3EDE4] dark:text-[#F3EFEA] dark:hover:bg-[#262422]"
            >
              <LayoutDashboard className="h-4 w-4 text-[#424844] dark:text-[#B4B0A7]" />
              <span>Workspace</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => goTo('/dashboard/posts/new')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-sans text-[13px] font-medium text-[#1D1C16] transition-colors hover:bg-[#F3EDE4] dark:text-[#F3EFEA] dark:hover:bg-[#262422]"
            >
              <PenLine className="h-4 w-4 text-[#424844] dark:text-[#B4B0A7]" />
              <span>Write Article</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => goTo(`/users/${user.id}`)}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-sans text-[13px] font-medium text-[#1D1C16] transition-colors hover:bg-[#F3EDE4] dark:text-[#F3EFEA] dark:hover:bg-[#262422]"
            >
              <Settings className="h-4 w-4 text-[#424844] dark:text-[#B4B0A7]" />
              <span>Account Settings</span>
            </button>
          </div>

          <div className="border-t border-[#EAE5DE]/70 pt-1 dark:border-[#262422]">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-sans text-[13px] font-medium text-[#9E3834] transition-colors hover:bg-[#FAECEB] dark:text-[#F87171] dark:hover:bg-[#2A1F1F]"
            >
              <LogOut className="h-4 w-4" />
              <span>Log out</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
