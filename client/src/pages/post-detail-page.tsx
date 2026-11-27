import {
  Bold,
  Bookmark,
  Check,
  ChevronDown,
  Heart,
  Italic,
  MessageSquare,
  Pause,
  PenLine,
  Quote,
  Share2,
  Volume2,
} from 'lucide-react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

import {
  EditorialActionButton,
  EditorialCard,
  EditorialCategoryPill,
  EditorialEyebrow,
  EditorialPillButton,
} from '@/components/editorial-ui';
import { CoverMedia } from '@/components/cover-media';
import { MarkdownBody } from '@/components/markdown-body';
import { PostListCard } from '@/components/post-list-card';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';
import {
  useCreateComment,
  useCreateLike,
  useDeleteLike,
} from '@/hooks/use-blog-mutations';
import {
  usePostComments,
  usePosts,
  usePublicPost,
} from '@/hooks/use-blog-queries';
import { extractMarkdownToc } from '@/lib/markdown-toc';
import { isAdmin } from '@/lib/roles';
import { cn } from '@/lib/utils';
import { type BlogPostDetail } from '@/services/blog-api';
import { getApiErrorMessage } from '@/services/http';

function formatPublishedDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatCommentTimestamp(value: string) {
  return new Date(value).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatHistoryTimestamp(value: string) {
  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function PostDetailPage() {
  const { postId = '' } = useParams();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuth();
  const {
    data: post,
    isLoading: isPostLoading,
    isError: isPostError,
  } = usePublicPost(postId);
  const { data: allPosts = [] } = usePosts();
  const createComment = useCreateComment(postId);
  const createLike = useCreateLike(postId);
  const deleteLike = useDeleteLike(postId);

  const [commentsOpen, setCommentsOpen] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [commentSort, setCommentSort] = useState<'newest' | 'oldest'>('newest');
  const [visibleCommentCount, setVisibleCommentCount] = useState(5);
  const [actionError, setActionError] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [citationCopied, setCitationCopied] = useState(false);
  const [fontScale, setFontScale] = useState<'base' | 'lg' | 'xl'>('base');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [diffLogOpen, setDiffLogOpen] = useState(false);
  const [savedPostIds, setSavedPostIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('sbs_saved_posts');
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });
  const [followedAuthors, setFollowedAuthors] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('sbs_followed_authors');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [readingProgress, setReadingProgress] = useState(0);
  const articleRef = useRef<HTMLElement>(null);
  const commentsSectionRef = useRef<HTMLElement>(null);

  const { data: comments = [], isLoading: isCommentsLoading } = usePostComments(
    postId,
    Boolean(post) && commentsOpen
  );

  const toc = useMemo(
    () => extractMarkdownToc(post?.content ?? ''),
    [post?.content]
  );

  useEffect(() => {
    if (!post) {
      return;
    }

    const updateReaderState = () => {
      const articleEl = articleRef.current;
      if (articleEl) {
        const rect = articleEl.getBoundingClientRect();
        const headerOffset = 96;
        const scrollableHeight = Math.max(
          1,
          rect.height - window.innerHeight + headerOffset
        );
        const progress = Math.round(
          Math.min(
            100,
            Math.max(0, ((headerOffset - rect.top) / scrollableHeight) * 100)
          )
        );
        setReadingProgress(progress);
      }

      if (toc.length > 0) {
        let currentId = toc[0].id;
        for (const heading of toc) {
          const el = document.getElementById(heading.id);
          if (el && el.getBoundingClientRect().top <= 140) {
            currentId = heading.id;
          }
        }
        setActiveSectionId(currentId);
      }
    };

    updateReaderState();
    window.addEventListener('scroll', updateReaderState, { passive: true });
    window.addEventListener('resize', updateReaderState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateReaderState);
      window.removeEventListener('resize', updateReaderState);
    };
  }, [post, toc]);

  useEffect(() => {
    if (!post || !window.location.hash) {
      return;
    }

    const hashId = decodeURIComponent(window.location.hash.slice(1));
    if (!hashId) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(hashId);
      if (!target) {
        return;
      }
      const top = target.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      setActiveSectionId(hashId);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [post]);

  const handleScrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (!target) {
      return;
    }
    const top = target.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    setActiveSectionId(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  const relatedPosts = allPosts
    .filter((item) => item.id !== post?.id && item.category === post?.category)
    .slice(0, 3);

  const canEdit =
    Boolean(user) &&
    Boolean(post) &&
    (post!.userId === user!.id || isAdmin(user!.role));

  const myLike = post?.likes.find((like) => like.userId === user?.id);
  const liked = Boolean(myLike);
  const likeCount = post?.likeCount ?? 0;
  const commentCount = Math.max(post?.commentCount ?? 0, comments.length);
  const isLiking = createLike.isPending || deleteLike.isPending;
  const isCommenting = createComment.isPending;
  const editHistory = post?.editHistory ?? [];
  const saved = Boolean(post && savedPostIds.includes(post.id));

  const handleToggleSave = () => {
    if (!post) return;
    setSavedPostIds((prev) => {
      const next = prev.includes(post.id)
        ? prev.filter((id) => id !== post.id)
        : [...prev, post.id];
      try {
        localStorage.setItem('sbs_saved_posts', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const handleShare = async () => {
    if (navigator.share && post) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt,
          url: window.location.href,
        });
        return;
      } catch {
        // fall back to clipboard copy if share is dismissed or unavailable
      }
    }
    await handleCopyLink();
  };

  const handleScrollToComments = () => {
    setCommentsOpen(true);
    window.requestAnimationFrame(() => {
      const el = commentsSectionRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleListen = () => {
    if (!post || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${post.title}. ${post.excerpt}. ${post.content.replace(/[#*_`>~-]/g, ' ')}`
    );
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCycleFontScale = () => {
    setFontScale((prev) =>
      prev === 'base' ? 'lg' : prev === 'lg' ? 'xl' : 'base'
    );
  };

  const handleCopyCitation = async () => {
    if (!post) return;
    const year = new Date(post.publishedAt).getFullYear();
    const citation = `${post.author} (${year}). "${post.title}". Loreva Press.`;
    try {
      await navigator.clipboard.writeText(citation);
      setCitationCopied(true);
      window.setTimeout(() => setCitationCopied(false), 2000);
    } catch {
      setActionError('Unable to copy citation.');
    }
  };

  const authorKey = post?.author ?? '';
  const isFollowingAuthor = Boolean(
    authorKey && followedAuthors.includes(authorKey)
  );

  const handleToggleFollow = () => {
    if (!authorKey) return;
    setFollowedAuthors((prev) => {
      const next = prev.includes(authorKey)
        ? prev.filter((name) => name !== authorKey)
        : [...prev, authorKey];
      try {
        localStorage.setItem('sbs_followed_authors', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const handleInsertFormatting = (prefix: string, suffix = '') => {
    setCommentText((prev) => {
      const trimmed = prev.trimEnd();
      if (!trimmed) {
        return `${prefix}text${suffix}`;
      }
      return `${trimmed} ${prefix}text${suffix}`;
    });
  };

  const loginHref = `/login?next=${encodeURIComponent(`/posts/${postId}`)}`;

  const invalidatePostData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['public', 'post', postId] }),
      queryClient.invalidateQueries({
        queryKey: ['public', 'post', postId, 'comments'],
      }),
      queryClient.invalidateQueries({ queryKey: ['public', 'posts'] }),
      queryClient.invalidateQueries({ queryKey: ['public', 'featured-posts'] }),
      queryClient.invalidateQueries({ queryKey: ['public', 'blog-feed'] }),
    ]);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setActionError('Unable to copy link.');
    }
  };

  const handleToggleLike = async () => {
    if (!post || !isAuthenticated || !user) {
      return;
    }

    setActionError(null);

    const previous = queryClient.getQueryData<BlogPostDetail>([
      'public',
      'post',
      postId,
    ]);

    try {
      if (myLike) {
        queryClient.setQueryData<BlogPostDetail>(
          ['public', 'post', postId],
          (current) =>
            current
              ? {
                  ...current,
                  likeCount: Math.max(0, current.likeCount - 1),
                  likes: current.likes.filter((like) => like.id !== myLike.id),
                }
              : current
        );

        await deleteLike.mutateAsync(myLike.id);
      } else {
        const created = await createLike.mutateAsync({ post_id: post.id });

        queryClient.setQueryData<BlogPostDetail>(
          ['public', 'post', postId],
          (current) =>
            current
              ? {
                  ...current,
                  likeCount: current.likeCount + 1,
                  likes: [
                    ...current.likes,
                    { id: created.id, userId: created.user_id },
                  ],
                }
              : current
        );
      }

      await invalidatePostData();
    } catch (error) {
      if (previous) {
        queryClient.setQueryData(['public', 'post', postId], previous);
      }
      setActionError(getApiErrorMessage(error, 'Unable to update like.'));
    }
  };

  const handleSubmitComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!post || !isAuthenticated || !user) {
      return;
    }

    const content = commentText.trim();
    if (!content) {
      return;
    }

    setActionError(null);

    try {
      await createComment.mutateAsync({
        content,
        post_id: post.id,
      });
      setCommentText('');
      setCommentsOpen(true);
      queryClient.setQueryData<BlogPostDetail>(
        ['public', 'post', postId],
        (current) =>
          current
            ? { ...current, commentCount: current.commentCount + 1 }
            : current
      );
      await invalidatePostData();
    } catch (error) {
      setActionError(getApiErrorMessage(error, 'Unable to post comment.'));
    }
  };

  if (isPostLoading) {
    return (
      <div className="w-full space-y-8">
        <Skeleton className="h-9 w-32 rounded-full" />
        <Skeleton className="aspect-[21/9] w-full rounded-[12px]" />
        <Skeleton className="h-40 w-full rounded-[12px]" />
      </div>
    );
  }

  if (isPostError || !post) {
    return (
      <div className="w-full space-y-6">
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-3xl">Post not found</CardTitle>
            <CardDescription>
              This story may be unpublished or no longer available.
              {!isAuthenticated ? (
                <>
                  {' '}
                  If this is your draft,{' '}
                  <Link
                    to={loginHref}
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    sign in
                  </Link>{' '}
                  to view it.
                </>
              ) : null}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const activeTocId = activeSectionId ?? toc[0]?.id ?? null;

  const tocPanel = (
    <aside aria-label="Table of contents">
      <EditorialCard surface="linen" className="flex w-full flex-col gap-4 p-6">
        <div className="flex w-full items-center justify-between gap-2">
          <EditorialEyebrow>INDEX OF SECTIONS</EditorialEyebrow>
          <span className="whitespace-nowrap font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#07241A] dark:text-[#F3EFEA]">
            {toc.length} {toc.length === 1 ? 'Movement' : 'Movements'}
          </span>
        </div>

        {toc.length === 0 ? (
          <p className="font-sans text-[13px] leading-[18px] text-[#424844] dark:text-[#B4B0A7]">
            No headings in this article.
          </p>
        ) : (
          <nav
            aria-label="Table of contents"
            className="flex w-full flex-col items-stretch gap-1 pb-2"
          >
            {toc.map((heading) => {
              const isActive = activeTocId === heading.id;
              return (
                <a
                  key={heading.id}
                  href={`#${heading.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    handleScrollToSection(heading.id);
                  }}
                  className={cn(
                    'flex w-full items-start rounded-[8px] px-4 py-2 text-left transition-colors duration-200',
                    heading.level === 3 && 'pl-7',
                    heading.level === 4 && 'pl-10',
                    isActive
                      ? 'bg-[#CAEADA] dark:bg-[#27392F]'
                      : 'bg-transparent hover:bg-[#07241A]/[0.04] dark:hover:bg-white/[0.05]'
                  )}
                >
                  <span
                    className={cn(
                      'font-sans text-[13px] leading-[18px]',
                      isActive
                        ? 'font-semibold text-[#032017] dark:text-[#E8EFEA]'
                        : 'font-normal text-[#424844] dark:text-[#B4B0A7]'
                    )}
                  >
                    {heading.text}
                  </span>
                </a>
              );
            })}
          </nav>
        )}

        <div className="flex w-full flex-col items-stretch gap-[6px] rounded-[8px] bg-[#F3EDE4] p-4 dark:bg-[#1E1C19]">
          <div className="flex items-center justify-between">
            <span className="font-sans text-[11px] font-medium leading-[14px] tracking-[0.44px] text-[#424844] dark:text-[#B4B0A7]">
              Reading Progress
            </span>
            <span className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#07241A] dark:text-[#F3EFEA]">
              {readingProgress}%
            </span>
          </div>
          <div className="h-[6px] w-full overflow-hidden rounded-full bg-[#E7E2D9] dark:bg-[#2A2723]">
            <div
              className="h-full rounded-full bg-[#07241A] transition-[width] duration-150 ease-out dark:bg-[#AECEBE]"
              style={{ width: `${readingProgress}%` }}
            />
          </div>
        </div>
      </EditorialCard>
    </aside>
  );

  const formattedLikeCount =
    likeCount >= 1000
      ? `${(likeCount / 1000).toFixed(1).replace(/\.0$/, '')}k`
      : String(likeCount);

  const latestEditionNumber = Math.max(1, editHistory.length);
  const latestEditor = editHistory[0]?.editorName ?? post.author;
  const latestRevisedDate = formatPublishedDate(
    editHistory[0]?.createdAt ?? post.publishedAt
  );
  const visibleRevisions = diffLogOpen ? editHistory : editHistory.slice(0, 3);

  const actionButtonBase =
    'flex h-[34px] w-full items-center justify-center gap-[6px] rounded-[8px] bg-white px-3 py-2 font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] text-[#1D1C16] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#FEF9F0] dark:bg-[#201E1B] dark:text-[#F3EFEA] dark:hover:bg-[#2A2723]';

  const rightSidebarPanel = (
    <aside className="flex w-full flex-col items-stretch gap-6">
      <div className="flex flex-col gap-4 rounded-[12px] bg-[#F8F3EA] p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715] dark:shadow-none">
        <span className="font-mono text-[11px] font-medium uppercase leading-4 tracking-[1.1px] text-[#424844] dark:text-[#B4B0A7]">
          ENGAGEMENT
        </span>

        <div className="grid w-full grid-cols-2 gap-[10px]">
          {isAuthenticated ? (
            <button
              type="button"
              disabled={isLiking}
              onClick={handleToggleLike}
              aria-pressed={liked}
              aria-label={liked ? 'Unlike post' : 'Like post'}
              className={cn(
                actionButtonBase,
                liked &&
                  'bg-[#CAEADA]/60 text-[#032017] ring-1 ring-[#07241A]/20 dark:bg-[#27392F] dark:text-[#E8EFEA] dark:ring-[#AECEBE]/30'
              )}
            >
              <Heart
                className={cn(
                  'h-[14px] w-[14px] shrink-0',
                  liked && 'fill-current text-[#07241A] dark:text-[#AECEBE]'
                )}
              />
              <span>{formattedLikeCount}</span>
            </button>
          ) : (
            <Link
              to={loginHref}
              aria-label="Sign in to like this post"
              className={actionButtonBase}
            >
              <Heart className="h-[14px] w-[14px] shrink-0" />
              <span>{formattedLikeCount}</span>
            </Link>
          )}

          <button
            type="button"
            onClick={handleScrollToComments}
            aria-label="Jump to comments"
            className={actionButtonBase}
          >
            <MessageSquare className="h-[14px] w-[14px] shrink-0" />
            <span>{commentCount}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleSave}
            aria-pressed={saved}
            aria-label={saved ? 'Remove bookmark' : 'Save article'}
            className={cn(
              actionButtonBase,
              saved &&
                'bg-[#CAEADA]/60 text-[#032017] ring-1 ring-[#07241A]/20 dark:bg-[#27392F] dark:text-[#E8EFEA] dark:ring-[#AECEBE]/30'
            )}
          >
            <Bookmark
              className={cn(
                'h-[14px] w-[14px] shrink-0',
                saved && 'fill-current text-[#07241A] dark:text-[#AECEBE]'
              )}
            />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void handleShare();
            }}
            aria-label={linkCopied ? 'Link copied' : 'Share article'}
            className={actionButtonBase}
          >
            {linkCopied ? (
              <Check className="h-[14px] w-[14px] shrink-0 text-[#07241A] dark:text-[#AECEBE]" />
            ) : (
              <Share2 className="h-[14px] w-[14px] shrink-0" />
            )}
            <span>{linkCopied ? 'Copied' : 'Share'}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-[12px] bg-[#F8F3EA] p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715] dark:shadow-none">
        <div className="flex w-full items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-medium uppercase leading-4 tracking-[1.1px] text-[#424844] dark:text-[#B4B0A7]">
            REVISION HISTORY
          </span>
          <button
            type="button"
            onClick={() => setDiffLogOpen((open) => !open)}
            aria-expanded={diffLogOpen}
            className="inline-flex h-5 shrink-0 items-center rounded-full bg-white px-2 py-[2px] font-sans text-[11px] font-medium leading-[14px] tracking-[0.44px] text-[#07241A] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#FEF9F0] dark:bg-[#262422] dark:text-[#F3EFEA] dark:hover:bg-[#302D2A]"
          >
            {diffLogOpen ? 'Close Diff' : 'Diff Log'}
          </button>
        </div>

        <div className="flex w-full flex-col items-start gap-1 rounded-[8px] bg-white p-4 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#201E1B]">
          <span className="font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] text-[#1D1C16] dark:text-[#F3EFEA]">
            Archived Edition #{latestEditionNumber}
          </span>
          <span className="font-sans text-[13px] font-normal leading-5 text-[#424844] dark:text-[#B4B0A7]">
            Last revised by {latestEditor} · {latestRevisedDate}
          </span>
        </div>

        {visibleRevisions.length === 0 ? (
          <div className="flex flex-col gap-1 border-t border-black/[0.06] pt-3 dark:border-white/[0.06]">
            <span className="font-sans text-[11px] font-medium leading-[14px] tracking-[0.44px] text-[#1D1C16] dark:text-[#F3EFEA]">
              Edition #1 · {post.author}
            </span>
            <time
              dateTime={post.publishedAt}
              className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]"
            >
              {formatHistoryTimestamp(post.publishedAt)}
            </time>
            <span className="mt-1 font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#07241A] dark:text-[#AECEBE]">
              Initial Folio
            </span>
          </div>
        ) : (
          <ol className="flex w-full flex-col gap-2">
            {visibleRevisions.map((entry, index) => {
              const editionNum = Math.max(1, editHistory.length - index);
              const isLatest = index === 0;
              return (
                <li
                  key={entry.id}
                  className="flex flex-col gap-1 border-b border-black/[0.05] py-2 last:border-b-0 dark:border-white/[0.06]"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-sans text-[11px] font-semibold leading-[14px] tracking-[0.44px] text-[#1D1C16] dark:text-[#F3EFEA]">
                      Edition #{editionNum} · {entry.editorName}
                    </span>
                  </div>
                  <time
                    dateTime={entry.createdAt}
                    className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]"
                  >
                    {formatHistoryTimestamp(entry.createdAt)}
                  </time>
                  <p
                    className={cn(
                      'font-mono text-[11px] font-medium leading-4 tracking-[0.35px] break-words',
                      isLatest
                        ? 'text-[#07241A] dark:text-[#AECEBE]'
                        : 'text-[#424844] dark:text-[#B4B0A7]',
                      !diffLogOpen && 'line-clamp-2'
                    )}
                  >
                    {entry.summary}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </aside>
  );

  return (
    <div className="w-full">
      <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)_250px] lg:gap-6 xl:gap-8">
        <div className="hidden lg:block">
          <div className="sticky top-[96px]">{tocPanel}</div>
        </div>

        <article
          ref={articleRef}
          className="flex w-full min-w-0 flex-1 flex-col items-stretch gap-10"
        >
          <header className="flex w-full flex-col items-start gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <EditorialCategoryPill
                label={post.category}
                variant="mint"
                showDot
              />
              {post.status === 'draft' ? (
                <Badge variant="draft">Draft</Badge>
              ) : null}
              <span className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
                •
              </span>
              <span className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
                {post.readTime.includes('read')
                  ? post.readTime
                  : `${post.readTime} read`}
              </span>
              <span className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
                •
              </span>
              <time
                dateTime={post.publishedAt}
                className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]"
              >
                {formatPublishedDate(post.publishedAt)}
              </time>
            </div>

            <h1
              className="font-display text-3xl font-normal leading-[1.18] tracking-[-0.66px] text-[#1D1C16] sm:text-[38px] lg:text-[44px] lg:leading-[52px] dark:text-[#F3EFEA]"
              style={{ fontVariationSettings: "'opsz' 44" }}
            >
              {post.title}
            </h1>

            {post.excerpt ? (
              <p
                className="font-display text-[19px] font-normal italic leading-[1.6] text-[#424844] sm:text-[21px] sm:leading-[34px] dark:text-[#B4B0A7]"
                style={{ fontVariationSettings: "'opsz' 21" }}
              >
                {post.excerpt}
              </p>
            ) : null}

            <div className="flex w-full flex-col gap-4 rounded-[12px] bg-[#F8F3EA] p-4 dark:border dark:border-white/[0.06] dark:bg-[#181715]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1E3A2F] font-mono text-xs font-semibold text-white">
                  {post.author
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase() ?? '')
                    .join('') || 'EV'}
                </div>
                <div className="flex min-w-0 flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    {post.userId ? (
                      <Link
                        to={`/users/${post.userId}`}
                        className="font-display text-[21px] font-semibold leading-7 text-[#1D1C16] transition-colors hover:text-[#07241A] dark:text-[#F3EFEA] dark:hover:text-[#AECEBE]"
                      >
                        {post.author}
                      </Link>
                    ) : (
                      <span className="font-display text-[21px] font-semibold leading-7 text-[#1D1C16] dark:text-[#F3EFEA]">
                        {post.author}
                      </span>
                    )}
                    <span className="rounded-full bg-[#07241A] px-2 py-[2px] font-sans text-[11px] font-medium leading-[14px] text-white dark:bg-[#AECEBE] dark:text-[#121110]">
                      Fellow
                    </span>
                  </div>
                  <p className="font-sans text-[13px] font-normal leading-5 text-[#424844] dark:text-[#B4B0A7]">
                    Contributing Fellow · {post.category}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-[6px]">
                <EditorialPillButton
                  variant="white"
                  onClick={handleToggleListen}
                  aria-pressed={isSpeaking}
                >
                  {isSpeaking ? (
                    <Pause className="h-3.5 w-3.5 text-[#07241A] dark:text-[#AECEBE]" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-[#07241A] dark:text-[#AECEBE]" />
                  )}
                  <span>{isSpeaking ? 'Pause' : 'Listen'}</span>
                </EditorialPillButton>

                <EditorialPillButton
                  variant="white"
                  onClick={handleCycleFontScale}
                  aria-label="Cycle reader font size"
                  title={`Font size: ${fontScale}`}
                  className="px-[10px]"
                >
                  Aa
                </EditorialPillButton>

                <EditorialPillButton
                  variant="white"
                  onClick={handleToggleSave}
                  aria-pressed={saved}
                  aria-label={saved ? 'Remove bookmark' : 'Bookmark article'}
                  className={cn(
                    'px-2 py-[5px] text-[#424844] dark:text-[#B4B0A7]',
                    saved && 'text-[#07241A] dark:text-[#AECEBE]'
                  )}
                >
                  <Bookmark
                    className="h-3.5 w-3.5"
                    fill={saved ? 'currentColor' : 'none'}
                  />
                </EditorialPillButton>

                <EditorialPillButton
                  variant="white"
                  onClick={() => {
                    void handleShare();
                  }}
                  aria-label="Share article"
                  className="px-2 py-[5px] text-[#424844] dark:text-[#B4B0A7]"
                >
                  {linkCopied ? (
                    <Check className="h-3.5 w-3.5 text-[#07241A] dark:text-[#AECEBE]" />
                  ) : (
                    <Share2 className="h-3.5 w-3.5" />
                  )}
                </EditorialPillButton>

                <EditorialPillButton
                  variant="muted"
                  onClick={() => {
                    void handleCopyCitation();
                  }}
                  className="px-[10px]"
                >
                  {citationCopied ? 'Cited' : 'Cite'}
                </EditorialPillButton>

                {canEdit ? (
                  <Link
                    to={`/dashboard/posts/${post.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#07241A] px-3 py-1 font-sans text-[12px] font-semibold leading-4 text-white transition-opacity hover:opacity-90 dark:bg-[#AECEBE] dark:text-[#121110]"
                  >
                    <PenLine className="h-3 w-3" />
                    <span>Edit</span>
                  </Link>
                ) : null}
              </div>
            </div>
          </header>

          <figure className="flex w-full flex-col gap-2">
            <div className="relative aspect-video w-full overflow-hidden rounded-[12px] bg-[#F3EDE4] shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)] dark:bg-[#262422]">
              {post.featuredImageUrl ? (
                <CoverMedia
                  src={post.featuredImageUrl}
                  alt={post.title}
                  variant="interactive"
                  loading="eager"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-[#1E3A2F] via-[#2C5142] to-[#07241A]" />
              )}
              <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-[#FEF9F0]/90 px-4 py-[6px] font-mono text-[11px] font-medium tracking-[0.55px] text-[#1D1C16] backdrop-blur-[12px] dark:bg-[#181715]/90 dark:text-[#F3EFEA]">
                FIG. 01 // {post.category.toUpperCase()}
              </span>
            </div>
            <figcaption className="font-sans text-[13px] font-normal italic leading-5 text-[#424844] dark:text-[#B4B0A7]">
              {post.title} — Archival plate from {post.category}.
            </figcaption>
          </figure>

          <div className="lg:hidden">{tocPanel}</div>

          <div
            className={cn(
              'flex w-full flex-col gap-10',
              fontScale === 'lg' && '[&_.markdown-body]:text-[18.5px]',
              fontScale === 'xl' && '[&_.markdown-body]:text-[20px]'
            )}
          >
            <MarkdownBody content={post.content} />
          </div>

          <section
            aria-label="Author biography"
            className="flex flex-wrap items-center justify-between gap-6 rounded-[12px] bg-[#F8F3EA] p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] sm:p-10 dark:border dark:border-white/[0.06] dark:bg-[#181715]"
          >
            <div className="flex flex-1 items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#1E3A2F] font-mono text-base font-semibold text-white">
                {post.author
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase() ?? '')
                  .join('') || 'EV'}
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] font-medium uppercase leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
                  WRITTEN BY
                </span>
                <h3 className="font-display text-[26px] font-medium leading-[34px] tracking-[-0.13px] text-[#1D1C16] dark:text-[#F3EFEA]">
                  {post.userId ? (
                    <Link
                      to={`/users/${post.userId}`}
                      className="transition-colors hover:text-[#1E3A2F] dark:hover:text-[#AECEBE]"
                    >
                      {post.author}
                    </Link>
                  ) : (
                    post.author
                  )}
                </h3>
                <p className="font-sans text-[13px] font-normal leading-5 text-[#424844] dark:text-[#B4B0A7]">
                  Senior Fellow &amp; Essayist in {post.category}, exploring
                  long-form scholarship and archival permanence.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {post.userId ? (
                <Link
                  to={`/users/${post.userId}`}
                  className="inline-flex h-8 shrink-0 items-center justify-center rounded-[8px] border border-[#EAE5DE] bg-white px-4 font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] text-[#1D1C16] transition-colors hover:bg-[#F3EDE4] dark:border-[#262422] dark:bg-[#1E1C19] dark:text-[#F3EFEA] dark:hover:bg-[#262422]"
                >
                  Profile
                </Link>
              ) : null}
              <button
                type="button"
                onClick={handleToggleFollow}
                aria-pressed={isFollowingAuthor}
                className={cn(
                  'inline-flex h-8 shrink-0 items-center justify-center rounded-[8px] px-5 font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] transition-opacity hover:opacity-90',
                  isFollowingAuthor
                    ? 'bg-[#CAEADA] text-[#032017] dark:bg-[#27392F] dark:text-[#E8EFEA]'
                    : 'bg-[#07241A] text-white dark:bg-[#AECEBE] dark:text-[#121110]'
                )}
              >
                {isFollowingAuthor ? 'Following' : 'Follow'}
              </button>
            </div>
          </section>

          <section
            ref={commentsSectionRef}
            id="post-comments"
            className="flex w-full flex-col gap-6 pt-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-[32px] font-medium leading-[40px] tracking-[-0.32px] text-[#1D1C16] dark:text-[#F3EFEA]">
                Deliberations ({commentCount})
              </h2>

              <div className="relative">
                <select
                  value={commentSort}
                  onChange={(event) =>
                    setCommentSort(event.target.value as 'newest' | 'oldest')
                  }
                  aria-label="Sort comments"
                  className="appearance-none rounded-full border-0 bg-[#F8F3EA] py-1.5 pr-8 pl-4 font-sans text-[12px] font-semibold leading-4 text-[#424844] focus:outline-none focus:ring-2 focus:ring-[#07241A]/20 dark:bg-[#181715] dark:text-[#B4B0A7]"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-[#424844] dark:text-[#B4B0A7]" />
              </div>
            </div>

            {actionError ? (
              <div className="rounded-[12px] border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {actionError}
              </div>
            ) : null}

            <div className="flex flex-col gap-4 rounded-[12px] bg-white p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715]">
              <span className="font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] text-[#424844] dark:text-[#B4B0A7]">
                Respond as {isAuthenticated && user?.name ? user.name : 'Reader'}
              </span>

              {isAuthenticated ? (
                <form
                  onSubmit={handleSubmitComment}
                  className="flex flex-col gap-4"
                >
                  <textarea
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    placeholder="Contribute a measured reflection or marginalia..."
                    aria-label="Comment"
                    disabled={isCommenting}
                    className="min-h-[104px] w-full resize-y rounded-[8px] border-0 bg-[#F8F3EA] p-4 font-sans text-[15px] font-normal leading-6 text-[#1D1C16] placeholder:text-[#424844] focus:outline-none focus:ring-2 focus:ring-[#07241A]/20 dark:bg-[#1E1C19] dark:text-[#F3EFEA] dark:placeholder:text-[#B4B0A7]"
                  />

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-[#424844] dark:text-[#B4B0A7]">
                      <button
                        type="button"
                        onClick={() => handleInsertFormatting('**', '**')}
                        aria-label="Bold text"
                        className="rounded p-1.5 transition-colors hover:bg-[#F3EDE4] hover:text-[#07241A] dark:hover:bg-[#262422] dark:hover:text-[#F3EFEA]"
                      >
                        <Bold className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInsertFormatting('*', '*')}
                        aria-label="Italic text"
                        className="rounded p-1.5 transition-colors hover:bg-[#F3EDE4] hover:text-[#07241A] dark:hover:bg-[#262422] dark:hover:text-[#F3EFEA]"
                      >
                        <Italic className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInsertFormatting('> ')}
                        aria-label="Quote text"
                        className="rounded p-1.5 transition-colors hover:bg-[#F3EDE4] hover:text-[#07241A] dark:hover:bg-[#262422] dark:hover:text-[#F3EFEA]"
                      >
                        <Quote className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <EditorialActionButton
                      type="submit"
                      variant="forest"
                      disabled={isCommenting || !commentText.trim()}
                      className="h-8 rounded-full px-6"
                    >
                      {isCommenting ? 'Publishing...' : 'Publish Reflection'}
                    </EditorialActionButton>
                  </div>
                </form>
              ) : (
                <p className="font-sans text-[15px] leading-6 text-[#424844] dark:text-[#B4B0A7]">
                  <Link
                    to={loginHref}
                    className="font-semibold text-[#07241A] underline underline-offset-4 dark:text-[#AECEBE]"
                  >
                    Sign in
                  </Link>{' '}
                  to contribute a measured reflection or marginalia.
                </p>
              )}
            </div>

            {isCommentsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-28 w-full rounded-[12px]" />
                <Skeleton className="h-28 w-full rounded-[12px]" />
              </div>
            ) : comments.length === 0 ? (
              <div className="rounded-[12px] bg-[#F8F3EA] p-6 font-sans text-[15px] leading-6 text-[#424844] dark:bg-[#181715] dark:text-[#B4B0A7]">
                No deliberations recorded yet. Be the first to leave a measured
                reflection.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {[...comments]
                  .sort((a, b) => {
                    const delta =
                      new Date(b.createdAt).getTime() -
                      new Date(a.createdAt).getTime();
                    return commentSort === 'newest' ? delta : -delta;
                  })
                  .slice(0, visibleCommentCount)
                  .map((comment, index) => {
                    const initials = comment.author
                      .split(' ')
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((part) => part[0]?.toUpperCase() ?? '')
                      .join('');
                    const isEven = index % 2 === 0;
                    const isPostAuthor = comment.author === post.author;

                    return (
                      <div
                        key={comment.id}
                        className="flex flex-col gap-3 rounded-[12px] bg-[#F8F3EA] p-6 dark:border dark:border-white/[0.06] dark:bg-[#181715]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold',
                                isEven
                                  ? 'bg-[#1E3A2F] text-[#86A496]'
                                  : 'bg-[#FDC39A] text-[#794E2E]'
                              )}
                            >
                              {initials || 'RD'}
                            </span>
                            <div className="flex flex-col">
                              <span className="font-display text-[21px] font-semibold leading-7 text-[#1D1C16] dark:text-[#F3EFEA]">
                                {comment.author}
                              </span>
                              <span className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
                                {isPostAuthor ? 'Author' : 'Fellow Reader'}
                              </span>
                            </div>
                          </div>

                          <time
                            dateTime={comment.createdAt}
                            className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#07241A] dark:text-[#AECEBE]"
                          >
                            {formatCommentTimestamp(comment.createdAt)}
                          </time>
                        </div>

                        <p className="font-sans text-[15px] font-normal leading-6 text-[#424844] dark:text-[#B4B0A7]">
                          {comment.body}
                        </p>
                      </div>
                    );
                  })}

                {comments.length > visibleCommentCount ? (
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCommentCount((count) => count + 5)
                    }
                    className="w-full rounded-[12px] bg-[#F8F3EA] p-4 text-center font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] text-[#424844] transition-colors hover:bg-[#F3EDE4] hover:text-[#07241A] dark:bg-[#181715] dark:text-[#B4B0A7] dark:hover:bg-[#1E1C19] dark:hover:text-[#F3EFEA]"
                  >
                    Load More Deliberations (
                    {comments.length - visibleCommentCount} remaining)
                  </button>
                ) : null}
              </div>
            )}
          </section>

          <div className="lg:hidden">{rightSidebarPanel}</div>

          {relatedPosts.length > 0 ? (
            <section className="space-y-4">
              <div>
                <h2 className="font-display text-3xl">More in {post.category}</h2>
                <p className="text-sm text-muted-foreground">
                  Related stories from the same topic.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {relatedPosts.map((item) => (
                  <PostListCard key={item.id} post={item} />
                ))}
              </div>
            </section>
          ) : null}
        </article>

        <div className="hidden lg:block">
          <div className="sticky top-[96px]">{rightSidebarPanel}</div>
        </div>
      </div>
    </div>
  );
}
