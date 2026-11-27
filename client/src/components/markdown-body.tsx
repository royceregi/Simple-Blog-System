import type { Components } from 'react-markdown';
import { type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';

import { slugifyMarkdownHeading } from '@/lib/markdown-toc';
import { cn } from '@/lib/utils';

const sanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    img: [
      ...(defaultSchema.attributes?.img ?? []),
      ['src'],
      ['alt'],
      ['title'],
      ['width'],
      ['height'],
    ],
    a: [
      ...(defaultSchema.attributes?.a ?? []),
      ['href'],
      ['title'],
      ['rel'],
      ['target'],
    ],
    code: [...(defaultSchema.attributes?.code ?? []), ['className']],
    h1: [...(defaultSchema.attributes?.h1 ?? []), ['id']],
    h2: [...(defaultSchema.attributes?.h2 ?? []), ['id']],
    h3: [...(defaultSchema.attributes?.h3 ?? []), ['id']],
    h4: [...(defaultSchema.attributes?.h4 ?? []), ['id']],
  },
};

function headingText(children: ReactNode): string {
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children);
  }

  if (Array.isArray(children)) {
    return children.map(headingText).join('');
  }

  if (
    children &&
    typeof children === 'object' &&
    'props' in children &&
    children.props &&
    typeof children.props === 'object' &&
    'children' in children.props
  ) {
    return headingText(
      (children.props as { children?: ReactNode }).children
    );
  }

  return '';
}

function createMarkdownComponents(): Components {
  const usedIds = new Map<string, number>();

  const heading =
    (Tag: 'h1' | 'h2' | 'h3' | 'h4'): NonNullable<Components['h1']> =>
    ({ children }) => {
      const text = headingText(children);
      const id = slugifyMarkdownHeading(text, usedIds);

      return (
        <Tag id={id} className="scroll-mt-28">
          {children}
        </Tag>
      );
    };

  return {
    a: ({ href, children, title }) => (
      <a href={href} title={title} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
    img: ({ src, alt, title }) => (
      <img src={src} alt={alt ?? ''} title={title} loading="lazy" />
    ),
    h1: heading('h1'),
    h2: heading('h2'),
    h3: heading('h3'),
    h4: heading('h4'),
  };
}

interface MarkdownBodyProps {
  content: string;
  className?: string;
}

export function MarkdownBody({ content, className }: MarkdownBodyProps) {
  const source = content.trim() ? content : '_No content yet._';
  const components = createMarkdownComponents();

  return (
    <div className={cn('markdown-body', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeSanitize, sanitizeSchema]]}
        components={components}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
