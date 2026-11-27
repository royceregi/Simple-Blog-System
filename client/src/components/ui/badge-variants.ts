import { cva } from 'class-variance-authority';

export const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        secondary:
          'border-transparent bg-secondary/12 text-secondary dark:bg-secondary/15',
        outline: 'border-border bg-transparent text-foreground',
        soft: 'border-transparent bg-accent text-accent-foreground',
        success:
          'border-transparent bg-success/12 text-success dark:bg-success/15',
        warning:
          'border-transparent bg-warning/12 text-warning dark:bg-warning/15',
        published:
          'border-transparent bg-primary/10 text-primary dark:bg-primary/15',
        draft:
          'border-transparent bg-warning/12 text-warning dark:bg-warning/15',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);
