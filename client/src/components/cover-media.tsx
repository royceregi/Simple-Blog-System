import { Film, Play } from 'lucide-react';
import { useState } from 'react';

import { parseCoverMedia } from '@/lib/cover-media';
import { cn } from '@/lib/utils';

interface CoverMediaProps {
  src?: string | null;
  alt: string;
  preferredKind?: 'image' | 'video';
  /**
   * 'interactive' renders full video controls or YouTube/Vimeo iframe (for detail page & editor preview).
   * 'card' renders muted looping video or a trailer badge overlay (for feed cards).
   */
  variant?: 'card' | 'interactive';
  className?: string;
  loading?: 'lazy' | 'eager';
  onError?: () => void;
}

export function CoverMedia({
  src,
  alt,
  preferredKind,
  variant = 'card',
  className,
  loading = 'lazy',
  onError,
}: CoverMediaProps) {
  const [hasError, setHasError] = useState(false);
  const media = parseCoverMedia(src, preferredKind);

  if (!media || hasError) {
    return null;
  }

  if (media.kind === 'youtube' || media.kind === 'vimeo') {
    if (variant === 'interactive' && media.embedUrl) {
      return (
        <iframe
          src={media.embedUrl}
          title={alt || 'Video trailer'}
          className={cn('h-full w-full border-0', className)}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }

    return (
      <div
        className={cn(
          'relative flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1E3A2F] via-[#27392F] to-[#07241A] text-white',
          className
        )}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
          <Play className="h-5 w-5 fill-current pl-0.5" />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/85">
          Video Trailer
        </span>
      </div>
    );
  }

  if (media.kind === 'video') {
    if (variant === 'interactive') {
      return (
        <video
          src={media.src}
          controls
          playsInline
          preload="metadata"
          aria-label={alt || 'Video trailer'}
          onError={() => {
            setHasError(true);
            onError?.();
          }}
          className={cn('h-full w-full bg-black object-cover', className)}
        />
      );
    }

    return (
      <div className={cn('relative h-full w-full overflow-hidden', className)}>
        <video
          src={media.src}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={alt || 'Video trailer'}
          onError={() => {
            setHasError(true);
            onError?.();
          }}
          className="h-full w-full object-cover"
        />
        <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-white backdrop-blur-sm">
          <Film className="h-3 w-3" />
          Trailer
        </span>
      </div>
    );
  }

  return (
    <img
      src={media.src}
      alt={alt}
      loading={loading}
      onError={() => {
        setHasError(true);
        onError?.();
      }}
      className={cn('h-full w-full object-cover', className)}
    />
  );
}
