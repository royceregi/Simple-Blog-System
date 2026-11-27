import {
  Bold,
  CheckSquare,
  Code2,
  Columns2,
  Eye,
  FileCode2,
  Heading2,
  Heading3,
  ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  PenLine,
  Quote,
  Strikethrough,
  Undo2,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';

import { MarkdownBody } from '@/components/markdown-body';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

export type EditorMode = 'write' | 'split' | 'preview';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  defaultMode?: EditorMode;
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
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-8 w-8 rounded-lg"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
    >
      {children}
    </Button>
  );
}

function ModeButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors',
        active
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:text-foreground'
      )}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}

export function MarkdownEditor({
  value,
  onChange,
  onBlur,
  placeholder = 'Write markdown with headings, links, and images…',
  disabled = false,
  className,
  defaultMode = 'write',
  'aria-invalid': ariaInvalid,
}: MarkdownEditorProps) {
  const [mode, setMode] = useState<EditorMode>(defaultMode);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [insertModal, setInsertModal] = useState<'link' | 'image' | null>(null);
  const [insertUrl, setInsertUrl] = useState('');
  const [insertLabel, setInsertLabel] = useState('');
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const metrics = useMemo(() => {
    const trimmed = value.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
    const chars = value.length;
    const readMinutes = Math.max(1, Math.ceil(words / 200));
    return { words, chars, readMinutes };
  }, [value]);

  const commitChange = useCallback(
    (next: string, cursorStart?: number, cursorEnd?: number) => {
      setUndoStack((prev) => [...prev.slice(-24), value]);
      onChange(next);
      if (cursorStart !== undefined && cursorEnd !== undefined) {
        requestAnimationFrame(() => {
          const textarea = textareaRef.current;
          if (!textarea) return;
          textarea.focus();
          textarea.setSelectionRange(cursorStart, cursorEnd);
        });
      }
    },
    [onChange, value]
  );

  const applySnippet = useCallback(
    (before: string, after = '', placeholderText = 'text') => {
      const textarea = textareaRef.current;
      if (!textarea || disabled) {
        return;
      }

      if (mode === 'preview') {
        setMode('write');
      }

      const { next, cursorStart, cursorEnd } = wrapSelection(
        textarea,
        value,
        before,
        after,
        placeholderText
      );
      commitChange(next, cursorStart, cursorEnd);
    },
    [commitChange, disabled, mode, value]
  );

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0 || disabled) {
      return;
    }
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    onChange(previous);
    requestAnimationFrame(() => textareaRef.current?.focus());
  }, [disabled, onChange, undoStack]);

  const openInsertPopover = useCallback(
    (kind: 'link' | 'image') => {
      const textarea = textareaRef.current;
      const selected = textarea
        ? value.slice(textarea.selectionStart, textarea.selectionEnd)
        : '';
      setInsertLabel(selected);
      setInsertUrl('');
      setInsertModal(kind);
    },
    [value]
  );

  const confirmInsertPopover = () => {
    const url = insertUrl.trim();
    if (!url || !insertModal) {
      return;
    }

    const label =
      insertLabel.trim() ||
      (insertModal === 'image' ? 'Image description' : 'Link text');
    const snippet =
      insertModal === 'image' ? `![${label}](${url})` : `[${label}](${url})`;

    const textarea = textareaRef.current;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const next = `${value.slice(0, start)}${snippet}${value.slice(end)}`;
      const caret = start + snippet.length;
      commitChange(next, caret, caret);
    } else {
      commitChange(`${value}${value ? '\n' : ''}${snippet}`);
    }

    setInsertModal(null);
    setInsertUrl('');
    setInsertLabel('');
  };

  useEffect(() => {
    if (!isFocusMode) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsFocusMode(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isFocusMode]);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    const mod = event.metaKey || event.ctrlKey;

    if (mod && event.key.toLowerCase() === 'b') {
      event.preventDefault();
      applySnippet('**', '**', 'bold');
      return;
    }

    if (mod && event.key.toLowerCase() === 'i') {
      event.preventDefault();
      applySnippet('_', '_', 'italic');
      return;
    }

    if (mod && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openInsertPopover('link');
      return;
    }

    if (mod && event.key.toLowerCase() === 'z' && !event.shiftKey && undoStack.length > 0) {
      event.preventDefault();
      handleUndo();
      return;
    }

    if (event.key === 'Tab') {
      event.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const next = `${value.slice(0, start)}  ${value.slice(end)}`;
      commitChange(next, start + 2, start + 2);
    }
  };

  const editorShell = (
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-[12px] border border-border bg-background',
        ariaInvalid && 'border-destructive',
        isFocusMode && 'h-full rounded-none border-0',
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/30 px-2.5 py-2">
        <div className="flex flex-wrap items-center gap-0.5">
          <ToolbarButton
            label="Bold (⌘B)"
            disabled={disabled}
            onClick={() => applySnippet('**', '**', 'bold')}
          >
            <Bold className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Italic (⌘I)"
            disabled={disabled}
            onClick={() => applySnippet('_', '_', 'italic')}
          >
            <Italic className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Strikethrough"
            disabled={disabled}
            onClick={() => applySnippet('~~', '~~', 'strikethrough')}
          >
            <Strikethrough className="h-4 w-4" />
          </ToolbarButton>

          <span className="mx-1 h-4 w-px bg-border" aria-hidden />

          <ToolbarButton
            label="Heading 2"
            disabled={disabled}
            onClick={() => applySnippet('\n## ', '', 'Heading')}
          >
            <Heading2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Heading 3"
            disabled={disabled}
            onClick={() => applySnippet('\n### ', '', 'Subheading')}
          >
            <Heading3 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Quote"
            disabled={disabled}
            onClick={() => applySnippet('\n> ', '', 'quote')}
          >
            <Quote className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Bullet list"
            disabled={disabled}
            onClick={() => applySnippet('\n- ', '', 'item')}
          >
            <List className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Numbered list"
            disabled={disabled}
            onClick={() => applySnippet('\n1. ', '', 'item')}
          >
            <ListOrdered className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Task list"
            disabled={disabled}
            onClick={() => applySnippet('\n- [ ] ', '', 'task')}
          >
            <CheckSquare className="h-4 w-4" />
          </ToolbarButton>

          <span className="mx-1 h-4 w-px bg-border" aria-hidden />

          <ToolbarButton
            label="Inline code"
            disabled={disabled}
            onClick={() => applySnippet('`', '`', 'code')}
          >
            <Code2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Code block"
            disabled={disabled}
            onClick={() => applySnippet('\n```\n', '\n```\n', 'code')}
          >
            <FileCode2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Divider"
            disabled={disabled}
            onClick={() => applySnippet('\n---\n', '', '')}
          >
            <Minus className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Insert link (⌘K)"
            disabled={disabled}
            onClick={() => openInsertPopover('link')}
          >
            <Link2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Insert image"
            disabled={disabled}
            onClick={() => openInsertPopover('image')}
          >
            <ImageIcon className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Undo toolbar edit"
            disabled={disabled || undoStack.length === 0}
            onClick={handleUndo}
          >
            <Undo2 className="h-4 w-4" />
          </ToolbarButton>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 rounded-full border border-border bg-background p-0.5">
            <ModeButton
              active={mode === 'write'}
              onClick={() => {
                setMode('write');
                requestAnimationFrame(() => textareaRef.current?.focus());
              }}
              icon={<PenLine className="h-3.5 w-3.5" />}
            >
              Write
            </ModeButton>
            <ModeButton
              active={mode === 'split'}
              onClick={() => setMode('split')}
              icon={<Columns2 className="h-3.5 w-3.5" />}
            >
              Split
            </ModeButton>
            <ModeButton
              active={mode === 'preview'}
              onClick={() => setMode('preview')}
              icon={<Eye className="h-3.5 w-3.5" />}
            >
              Preview
            </ModeButton>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={() => setIsFocusMode((prev) => !prev)}
            aria-label={isFocusMode ? 'Exit focus mode' : 'Enter focus mode'}
            title={isFocusMode ? 'Exit focus mode (Esc)' : 'Focus mode'}
          >
            {isFocusMode ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {insertModal ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-border/70 bg-muted/20 px-3 py-2.5">
          <Input
            className="h-9 min-w-[200px] flex-1"
            placeholder={
              insertModal === 'image'
                ? 'https://example.com/cover.jpg'
                : 'https://example.com'
            }
            value={insertUrl}
            onChange={(event) => setInsertUrl(event.target.value)}
            autoFocus
          />
          <Input
            className="h-9 min-w-[160px] flex-1"
            placeholder={
              insertModal === 'image' ? 'Alt text' : 'Link label'
            }
            value={insertLabel}
            onChange={(event) => setInsertLabel(event.target.value)}
          />
          <Button type="button" size="sm" onClick={confirmInsertPopover}>
            Insert {insertModal}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setInsertModal(null)}
            aria-label="Cancel insert"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : null}

      <div
        className={cn(
          'grid flex-1',
          mode === 'split' ? 'lg:grid-cols-2 lg:divide-x lg:divide-border' : ''
        )}
      >
        {mode !== 'preview' ? (
          <Textarea
            ref={textareaRef}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={onBlur}
            placeholder={placeholder}
            disabled={disabled}
            aria-invalid={ariaInvalid}
            aria-label="Markdown content"
            className={cn(
              'resize-y rounded-none border-0 bg-transparent p-4 font-mono text-[14px] leading-relaxed shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 sm:p-5',
              isFocusMode ? 'min-h-[calc(100vh-140px)] resize-none' : 'min-h-80'
            )}
          />
        ) : null}

        {mode !== 'write' ? (
          <div
            className={cn(
              'overflow-y-auto bg-muted/10 px-4 py-4 sm:px-6 sm:py-5',
              isFocusMode ? 'min-h-[calc(100vh-140px)]' : 'min-h-80 max-h-[640px]'
            )}
          >
            {value.trim() ? (
              <MarkdownBody content={value} />
            ) : (
              <p className="font-sans text-sm italic text-muted-foreground">
                Nothing to preview yet. Start writing markdown to see it
                rendered here.
              </p>
            )}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-muted/20 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
        <div className="flex items-center gap-4">
          <span>{metrics.words} words</span>
          <span>{metrics.chars} chars</span>
          <span>~{metrics.readMinutes} min read</span>
        </div>
        <span className="hidden sm:inline">
          Shortcuts: ⌘B Bold · ⌘I Italic · ⌘K Link · Tab Indent
        </span>
      </div>
    </div>
  );

  if (isFocusMode) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-background">
        {editorShell}
      </div>
    );
  }

  return editorShell;
}
