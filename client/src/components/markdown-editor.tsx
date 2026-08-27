import {
  Bold,
  Code2,
  Heading2,
  ImageIcon,
  Italic,
  Link2,
  List,
  Quote,
} from 'lucide-react';
import { useRef, useState, type ReactNode, type RefObject } from 'react';

import { MarkdownBody } from '@/components/markdown-body';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

type EditorTab = 'write' | 'preview';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  'aria-invalid'?: boolean;
}

function wrapSelection(
  textarea: HTMLTextAreaElement,
  value: string,
  before: string,
  after = '',
  placeholder = 'text'
) {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selected = value.slice(start, end) || placeholder;
  const next = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
  const cursorStart = start + before.length;
  const cursorEnd = cursorStart + selected.length;

  return { next, cursorStart, cursorEnd };
}

function ToolbarButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-8 w-8"
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      {children}
    </Button>
  );
}

export function MarkdownEditor({
  value,
  onChange,
  onBlur,
  placeholder = 'Write markdown with headings, links, and images…',
  disabled = false,
  className,
  'aria-invalid': ariaInvalid,
}: MarkdownEditorProps) {
  const [tab, setTab] = useState<EditorTab>('write');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const applySnippet = (
    before: string,
    after = '',
    placeholderText = 'text'
  ) => {
    const textarea = textareaRef.current;
    if (!textarea || disabled) {
      return;
    }

    const { next, cursorStart, cursorEnd } = wrapSelection(
      textarea,
      value,
      before,
      after,
      placeholderText
    );
    onChange(next);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  return (
    <div
      className={cn(
        'overflow-hidden rounded-3xl border border-border bg-background',
        ariaInvalid && 'border-destructive',
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/30 px-2 py-1.5">
        <div className="flex flex-wrap items-center gap-0.5">
          <ToolbarButton
            label="Bold"
            onClick={() => applySnippet('**', '**', 'bold')}
          >
            <Bold className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Italic"
            onClick={() => applySnippet('_', '_', 'italic')}
          >
            <Italic className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Heading"
            onClick={() => applySnippet('\n## ', '', 'Heading')}
          >
            <Heading2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Quote"
            onClick={() => applySnippet('\n> ', '', 'quote')}
          >
            <Quote className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="List"
            onClick={() => applySnippet('\n- ', '', 'item')}
          >
            <List className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Code"
            onClick={() => applySnippet('`', '`', 'code')}
          >
            <Code2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Link"
            onClick={() => applySnippet('[', '](https://)', 'link text')}
          >
            <Link2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Image"
            onClick={() =>
              applySnippet('![', '](https://example.com/image.jpg)', 'alt text')
            }
          >
            <ImageIcon className="h-4 w-4" />
          </ToolbarButton>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-border bg-background p-0.5">
          <TabButton
            active={tab === 'write'}
            onClick={() => setTab('write')}
            textareaRef={textareaRef}
          >
            Write
          </TabButton>
          <TabButton
            active={tab === 'preview'}
            onClick={() => setTab('preview')}
          >
            Preview
          </TabButton>
        </div>
      </div>

      {tab === 'write' ? (
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={ariaInvalid}
          aria-label="Markdown content"
          className="min-h-64 resize-y rounded-none border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
        />
      ) : (
        <div className="min-h-64 bg-muted/10 px-4 py-4 sm:px-5">
          <MarkdownBody content={value} />
        </div>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
  textareaRef,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        onClick();
        if (textareaRef?.current) {
          requestAnimationFrame(() => textareaRef.current?.focus());
        }
      }}
      className={cn(
        'rounded-full px-3 py-1 text-xs font-medium transition-colors',
        active
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:text-foreground'
      )}
    >
      {children}
    </button>
  );
}
