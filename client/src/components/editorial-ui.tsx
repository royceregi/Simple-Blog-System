import { type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

import { cn } from '@/lib/utils';

interface EditorialCardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: 'linen' | 'white' | 'forest';
  children: ReactNode;
}

const cardSurfaceClasses: Record<
  NonNullable<EditorialCardProps['surface']>,
  string
> = {
  linen:
    'bg-[#F8F3EA] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715] dark:shadow-none',
  white:
    'bg-white shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715] dark:shadow-none',
  forest:
    'bg-[#07241A] text-white shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] dark:border dark:border-[#27392F]',
};

/** Editorial surface card shared across landing and reader views. */
export function EditorialCard({
  surface = 'linen',
  className,
  children,
  ...props
}: EditorialCardProps) {
  return (
    <div
      className={cn(
        'rounded-[12px]',
        cardSurfaceClasses[surface],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface EditorialEyebrowProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
}

/** Monospace uppercase eyebrow label used in editorial cards and headers. */
export function EditorialEyebrow({
  className,
  children,
  ...props
}: EditorialEyebrowProps) {
  return (
    <span
      className={cn(
        'font-mono text-[11px] font-medium uppercase leading-4 tracking-[1.1px] text-[#424844] dark:text-[#B4B0A7]',
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

interface EditorialCategoryPillProps {
  label: string;
  variant?: 'mint' | 'frosted';
  showDot?: boolean;
  className?: string;
}

/** Category pill badge matching the landing page and reader header. */
export function EditorialCategoryPill({
  label,
  variant = 'mint',
  showDot = false,
  className,
}: EditorialCategoryPillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-[6px] rounded-full',
        variant === 'mint' &&
          'bg-[#CAEADA] px-4 py-1 font-sans text-[11px] font-medium leading-[14px] tracking-[0.44px] text-[#032017] dark:bg-[#27392F] dark:text-[#E8EFEA]',
        variant === 'frosted' &&
          'bg-[#FEF9F0]/90 px-[10px] py-1 font-mono text-[11px] font-semibold uppercase leading-4 tracking-[0.55px] text-[#07241A] backdrop-blur-[4px] dark:bg-[#181715]/90 dark:text-[#F3EFEA]',
        className
      )}
    >
      {showDot ? (
        <span className="h-[6px] w-[6px] shrink-0 rounded-full bg-[#07241A] dark:bg-[#AECEBE]" />
      ) : null}
      <span>{label}</span>
    </span>
  );
}

type PillVariant = 'white' | 'forest' | 'muted' | 'mint';

const pillVariantClasses: Record<PillVariant, string> = {
  white:
    'bg-white text-[#1D1C16] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] hover:bg-[#FEF9F0] dark:bg-[#201E1B] dark:text-[#F3EFEA] dark:hover:bg-[#2A2723]',
  forest:
    'bg-[#07241A] text-white hover:opacity-90 dark:bg-[#AECEBE] dark:text-[#121110]',
  muted:
    'bg-[#EDE7DF] text-[#424844] hover:text-[#07241A] dark:bg-[#262422] dark:text-[#B4B0A7] dark:hover:text-[#F3EFEA]',
  mint:
    'bg-[#CAEADA] text-[#032017] hover:opacity-90 dark:bg-[#27392F] dark:text-[#E8EFEA]',
};

interface EditorialPillButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PillVariant;
  children: ReactNode;
}

/** Pill-shaped action button matching the landing & reader utility controls. */
export function EditorialPillButton({
  variant = 'white',
  className,
  type = 'button',
  children,
  ...props
}: EditorialPillButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-[6px] rounded-[8px] px-4 py-1 font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        pillVariantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

type ActionButtonVariant = 'forest' | 'linen' | 'white' | 'umber';

const actionVariantClasses: Record<ActionButtonVariant, string> = {
  forest:
    'bg-[#07241A] text-white shadow-[0px_1px_2px_rgba(0,0,0,0.05)] hover:opacity-90 dark:bg-[#AECEBE] dark:text-[#121110]',
  linen:
    'bg-[#F3EDE4] text-[#07241A] hover:bg-[#EAE2D6] dark:bg-[#262422] dark:text-[#F3EFEA] dark:hover:bg-[#302D2A]',
  white:
    'bg-white text-[#1D1C16] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] hover:bg-[#FEF9F0] dark:bg-[#201E1B] dark:text-[#F3EFEA] dark:hover:bg-[#2A2723]',
  umber:
    'bg-[#805533] text-white shadow-[0px_1px_2px_rgba(0,0,0,0.05)] hover:bg-[#6E482B] dark:bg-[#9A6842] dark:hover:bg-[#805533]',
};

interface EditorialActionButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ActionButtonVariant;
  children: ReactNode;
}

/** Rounded-8px editorial button matching landing CTAs and reader actions. */
export function EditorialActionButton({
  variant = 'white',
  className,
  type = 'button',
  children,
  ...props
}: EditorialActionButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-[6px] rounded-[8px] px-4 py-2 font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        actionVariantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

interface EditorialActionLinkProps extends LinkProps {
  variant?: ActionButtonVariant;
  children: ReactNode;
}

/** Rounded-8px editorial link matching landing CTAs and reader action links. */
export function EditorialActionLink({
  variant = 'forest',
  className,
  children,
  ...props
}: EditorialActionLinkProps) {
  return (
    <Link
      className={cn(
        'inline-flex items-center justify-center gap-[6px] rounded-[8px] px-4 py-2 font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] whitespace-nowrap transition-colors',
        actionVariantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </Link>
  );
}
