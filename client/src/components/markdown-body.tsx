import type { Components } from 'react-markdown';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';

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
  },
};

const markdownComponents: Components = {
  a: ({ href, children, title }) => (
    <a href={href} title={title} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
  img: ({ src, alt, title }) => (
    <img src={src} alt={alt ?? ''} title={title} loading="lazy" />
  ),
};

interface MarkdownBodyProps {
  content: string;
  className?: string;
}

export function MarkdownBody({ content, className }: MarkdownBodyProps) {
  const source = content.trim() ? content : '_No content yet._';

  return (
    <div className={cn('markdown-body', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeSanitize, sanitizeSchema]]}
        components={markdownComponents}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
