import { Monitor, Moon, Sun } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
  iconOnly?: boolean;
}

export function ThemeToggle({
  className,
  showLabel = false,
  iconOnly = false,
}: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();

  if (showLabel) {
    return (
      <div
        className={cn(
          'flex items-center gap-1 rounded-full border border-border bg-card/80 p-1',
          className
        )}
      >
        <Button
          type="button"
          variant={theme === 'light' ? 'soft' : 'ghost'}
          size="sm"
          className="h-8 px-3"
          onClick={() => setTheme('light')}
          aria-label="Use light theme"
        >
          <Sun className="h-4 w-4" />
          Light
        </Button>
        <Button
          type="button"
          variant={theme === 'dark' ? 'soft' : 'ghost'}
          size="sm"
          className="h-8 px-3"
          onClick={() => setTheme('dark')}
          aria-label="Use dark theme"
        >
          <Moon className="h-4 w-4" />
          Dark
        </Button>
        <Button
          type="button"
          variant={theme === 'system' ? 'soft' : 'ghost'}
          size="sm"
          className="h-8 px-3"
          onClick={() => setTheme('system')}
          aria-label="Use system theme"
        >
          <Monitor className="h-4 w-4" />
          Auto
        </Button>
      </div>
    );
  }

  if (iconOnly) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={className}
        onClick={toggleTheme}
        aria-label={
          resolvedTheme === 'dark'
            ? 'Switch to light theme'
            : 'Switch to dark theme'
        }
      >
        {resolvedTheme === 'dark' ? (
          <Sun className="h-4 w-4" />
        ) : (
          <Moon className="h-4 w-4" />
        )}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={className}
      onClick={toggleTheme}
      aria-label={
        resolvedTheme === 'dark'
          ? 'Switch to light theme'
          : 'Switch to dark theme'
      }
    >
      {resolvedTheme === 'dark' ? (
        <Sun className="h-4 w-4" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
      {resolvedTheme === 'dark' ? 'Light' : 'Dark'}
    </Button>
  );
}
