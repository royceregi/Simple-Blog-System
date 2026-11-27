export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

function slugifyHeading(text: string, used: Map<string, number>) {
  const base =
    text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'section';

  const count = used.get(base) ?? 0;
  used.set(base, count + 1);

  return count === 0 ? base : `${base}-${count}`;
}

/** Extract markdown TOC entries (#–####) with stable slug ids, skipping code blocks. */
export function extractMarkdownToc(content: string): TocHeading[] {
  const used = new Map<string, number>();
  const headings: TocHeading[] = [];
  let inFence = false;
  let fenceChar = '';

  for (const rawLine of content.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    const fenceMatch = /^(```+|~~~+)/.exec(trimmed);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = marker;
      } else if (marker === fenceChar) {
        inFence = false;
        fenceChar = '';
      }
      continue;
    }

    if (inFence) {
      continue;
    }

    const match = /^(#{1,4})\s+(.+?)\s*$/.exec(trimmed);
    if (!match) {
      continue;
    }

    const text = match[2]
      .replace(/\s+#+\s*$/, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[*_`~]/g, '')
      .trim();
    if (!text) {
      continue;
    }

    headings.push({
      id: slugifyHeading(text, used),
      text,
      level: match[1].length,
    });
  }

  return headings;
}

export function slugifyMarkdownHeading(
  text: string,
  used: Map<string, number> = new Map()
) {
  return slugifyHeading(text.replace(/[*_`~]/g, '').trim(), used);
}
