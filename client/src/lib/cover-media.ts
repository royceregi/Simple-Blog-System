export type CoverMediaKind = 'image' | 'video' | 'youtube' | 'vimeo';

export interface ParsedCoverMedia {
  kind: CoverMediaKind;
  src: string;
  embedUrl?: string;
}

const VIDEO_EXTENSION_RE = /\.(mp4|webm|ogg|ogv|mov|m4v)(?:$|[?#])/i;

function extractYouTubeId(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, '').toLowerCase();

  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0];
    return id || null;
  }

  if (host === 'youtube.com' || host === 'm.youtube.com') {
    if (url.pathname === '/watch') {
      return url.searchParams.get('v');
    }
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] === 'embed' || parts[0] === 'shorts') {
      return parts[1] ?? null;
    }
  }

  return null;
}

function extractVimeoId(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, '').toLowerCase();
  if (host !== 'vimeo.com' && host !== 'player.vimeo.com') {
    return null;
  }

  const parts = url.pathname.split('/').filter(Boolean);
  const candidate = parts[parts.length - 1];
  return candidate && /^\d+$/.test(candidate) ? candidate : null;
}

export function parseCoverMedia(
  rawUrl?: string | null,
  preferredKind?: 'image' | 'video'
): ParsedCoverMedia | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);

    const youtubeId = extractYouTubeId(parsed);
    if (youtubeId) {
      return {
        kind: 'youtube',
        src: trimmed,
        embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`,
      };
    }

    const vimeoId = extractVimeoId(parsed);
    if (vimeoId) {
      return {
        kind: 'vimeo',
        src: trimmed,
        embedUrl: `https://player.vimeo.com/video/${vimeoId}`,
      };
    }
  } catch {
    // Fall back to extension / preferredKind check if URL constructor rejects
  }

  if (VIDEO_EXTENSION_RE.test(trimmed) || preferredKind === 'video') {
    return {
      kind: 'video',
      src: trimmed,
    };
  }

  return {
    kind: 'image',
    src: trimmed,
  };
}

export function isVideoCover(rawUrl?: string | null): boolean {
  const media = parseCoverMedia(rawUrl);
  return Boolean(media && media.kind !== 'image');
}
