import {
  ArrowRight,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  List,
  Search,
  Star,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { CoverMedia } from '@/components/cover-media';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useBlogFeed, usePosts } from '@/hooks/use-blog-queries';
import { cn } from '@/lib/utils';

export function HomePage() {
  const { data, isLoading, isError } = useBlogFeed();
  const { data: allPosts = [] } = usePosts();
  const featuredPosts = useMemo(() => data?.posts ?? [], [data?.posts]);
  const categories = useMemo(() => data?.categories ?? [], [data?.categories]);
  const tags = useMemo(() => data?.tags ?? [], [data?.tags]);

  const [savedPostIds, setSavedPostIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('sbs_saved_posts');
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'curated' | 'newest' | 'oldest' | 'title'>(
    'curated'
  );
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeCategory, setActiveCategory] = useState('All Articles');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [requestedPage, setRequestedPage] = useState(1);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const postsPerPage = 9;

  const handleNewsletterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed) return;
    try {
      localStorage.setItem('sbs_newsletter_email', trimmed);
    } catch {
      // ignore storage quota errors
    }
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (!isEditable && event.key === '/') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const categoryFilters = useMemo(() => {
    const basePosts = allPosts.length > 0 ? allPosts : featuredPosts;
    const categoryItems =
      categories.length > 0
        ? categories.map((category) => ({
            name: category.name,
            count:
              category.postCount > 0
                ? category.postCount
                : basePosts.filter((post) => post.category === category.name)
                    .length,
          }))
        : [...new Set(basePosts.map((post) => post.category))]
            .sort()
            .map((name) => ({
              name,
              count: basePosts.filter((post) => post.category === name).length,
            }));

    return [
      { name: 'All Articles', count: basePosts.length },
      ...categoryItems,
    ];
  }, [allPosts, categories, featuredPosts]);

  const topicalThreads = useMemo(() => {
    if (tags.length > 0) {
      return tags.slice(0, 6).map((tag) => tag.name);
    }
    return [...new Set(allPosts.flatMap((post) => post.tags))].slice(0, 6);
  }, [allPosts, tags]);

  const filteredPosts = useMemo(() => {
    const sourcePosts = allPosts.length > 0 ? allPosts : featuredPosts;
    const normalizedQuery = searchTerm.trim().toLowerCase();

    const filtered = sourcePosts.filter((post) => {
      const matchesSearch =
        normalizedQuery.length === 0 ||
        `${post.title} ${post.excerpt} ${post.category} ${post.author} ${post.tags.join(' ')}`
          .toLowerCase()
          .includes(normalizedQuery);

      const matchesCategory =
        activeCategory === 'All Articles' || post.category === activeCategory;

      const matchesTag =
        activeTag === null ||
        post.tags.some(
          (tag) => tag.toLowerCase() === activeTag.toLowerCase()
        );

      return matchesSearch && matchesCategory && matchesTag;
    });

    const sorted = [...filtered];
    if (sortBy === 'curated') {
      sorted.sort(
        (a, b) =>
          b.likeCount + b.commentCount - (a.likeCount + a.commentCount)
      );
    } else if (sortBy === 'newest') {
      sorted.sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
    } else if (sortBy === 'oldest') {
      sorted.sort(
        (a, b) =>
          new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
      );
    } else if (sortBy === 'title') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    }

    return sorted;
  }, [activeCategory, activeTag, allPosts, featuredPosts, searchTerm, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / postsPerPage));
  const currentPage = Math.min(Math.max(requestedPage, 1), totalPages);
  const paginatedPosts = useMemo(
    () =>
      filteredPosts.slice(
        (currentPage - 1) * postsPerPage,
        currentPage * postsPerPage
      ),
    [currentPage, filteredPosts, postsPerPage]
  );

  const paginationTokens = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const tokens: Array<number | 'ellipsis-left' | 'ellipsis-right'> = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    if (start > 2) {
      tokens.push('ellipsis-left');
    }
    for (let page = start; page <= end; page += 1) {
      tokens.push(page);
    }
    if (end < totalPages - 1) {
      tokens.push('ellipsis-right');
    }
    tokens.push(totalPages);
    return tokens;
  }, [currentPage, totalPages]);

  const spotlightPost = featuredPosts[0] ?? allPosts[0] ?? null;
  const spotlightId = spotlightPost?.id ?? 0;
  const isSpotlightSaved = savedPostIds.includes(spotlightId);

  const toggleSaveSpotlight = () => {
    setSavedPostIds((prev) => {
      const next = prev.includes(spotlightId)
        ? prev.filter((id) => id !== spotlightId)
        : [...prev, spotlightId];
      try {
        localStorage.setItem('sbs_saved_posts', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const spotlightCategory = spotlightPost?.category ?? '';
  const spotlightReadTime = spotlightPost?.readTime
    ? spotlightPost.readTime.includes('read')
      ? spotlightPost.readTime
      : `${spotlightPost.readTime} read`
    : '1 min read';
  const spotlightTitle = spotlightPost?.title ?? '';
  const spotlightExcerpt = spotlightPost?.excerpt ?? '';
  const spotlightAuthor = spotlightPost?.author ?? 'Author';
  const spotlightInitials = spotlightAuthor
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
  const spotlightDate = spotlightPost?.publishedAt
    ? new Date(spotlightPost.publishedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';
  const spotlightHref = spotlightPost ? `/posts/${spotlightPost.id}` : '/posts';

  const stats = useMemo(() => {
    const articleCount = allPosts.length;
    const categoryCount = categories.length;

    const uniqueAuthors = new Set(
      allPosts
        .map((post) => post.authorId ?? post.author)
        .filter((value) => value !== undefined && value !== '')
    );
    const fellowCount = uniqueAuthors.size;

    const readMinutes = allPosts
      .map((post) => Number.parseInt(post.readTime, 10))
      .filter((minutes) => Number.isFinite(minutes) && minutes > 0);
    const avgReadMinutes =
      readMinutes.length > 0
        ? Math.round(
            readMinutes.reduce((sum, minutes) => sum + minutes, 0) /
              readMinutes.length
          )
        : 0;

    return {
      articleCount,
      categoryCount,
      fellowCount,
      avgReadMinutes,
    };
  }, [allPosts, categories.length]);

  const metricItems = [
    {
      label: 'INDEXED CORPUS',
      value: `${stats.articleCount} Articles`,
    },
    {
      label: 'CURATED SHELVES',
      value: `${stats.categoryCount} Categories`,
    },
    {
      label: 'CONTRIBUTING GUILD',
      value: `${stats.fellowCount} Fellows`,
    },
    {
      label: 'ATTENTIVE CADENCE',
      value: `${stats.avgReadMinutes} Min Avg`,
    },
  ];

  return (
    <div className="space-y-8 lg:space-y-10">
      <section className="flex w-full flex-col items-start gap-6 pt-2 pb-4">
        <div className="flex w-full max-w-[896px] flex-col items-start">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-[6px] rounded-full bg-[#07241A]/5 px-[10px] py-[2px] dark:bg-[#AECEBE]/10">
              <span className="h-[6px] w-[6px] shrink-0 rounded-full bg-[#07241A] dark:bg-[#AECEBE]" />
              <span className="font-mono text-[11px] font-medium uppercase leading-4 tracking-[1.1px] text-[#07241A] dark:text-[#F3EFEA]">
                THE PERPETUAL ARCHIVE // {stats.articleCount} COLLECTED ESSAYS
              </span>
            </span>
            <span className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#727974] dark:text-[#B4B0A7]">
              Folio Index Vol. IV
            </span>
          </div>

          <h1
            className="mb-2 font-display text-4xl font-normal leading-[1.15] tracking-[-1.4px] text-[#07241A] sm:text-[44px] lg:text-[56px] lg:leading-[64px] dark:text-[#F3EFEA]"
            style={{ fontVariationSettings: "'opsz' 56" }}
          >
            Explore All Articles &amp; Field Dispatches
          </h1>

          <p className="max-w-[672px] font-sans text-[17px] font-normal leading-[28px] text-[#424844] dark:text-[#B4B0A7]">
            An intentional collection of slow-form essays, critical monographs,
            and speculative treatises curated across philosophical,
            architectural, and literary disciplines.
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-4 rounded-[12px] bg-[#F3EDE4] p-4 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] lg:grid-cols-4 dark:bg-[#1E1C19]">
          {metricItems.map((item) => (
            <div
              key={item.label}
              className="flex flex-col items-start gap-[2px]"
            >
              <span className="font-mono text-[11px] font-medium uppercase leading-4 tracking-[0.55px] text-[#727974] dark:text-[#B4B0A7]">
                {item.label}
              </span>
              <span
                className="font-display text-[21px] font-semibold leading-7 text-[#07241A] dark:text-[#F3EFEA]"
                style={{ fontVariationSettings: "'opsz' 21" }}
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {spotlightPost ? (
        <section className="w-full py-2">
          <article className="flex min-h-[380px] w-full flex-col overflow-hidden rounded-[12px] bg-white shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)] lg:flex-row dark:bg-[#181715]">
            <div className="relative min-h-[260px] w-full shrink-0 sm:min-h-[320px] lg:min-h-[380px] lg:w-[42%] lg:max-w-[560px]">
              {spotlightPost.featuredImageUrl ? (
                <CoverMedia
                  src={spotlightPost.featuredImageUrl}
                  alt={spotlightTitle}
                  variant="interactive"
                  className="absolute inset-0"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#1E3A2F] via-[#2C5142] to-[#07241A]" />
              )}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(7, 36, 26, 0.3) 0%, rgba(7, 36, 26, 0) 50%, rgba(7, 36, 26, 0) 100%)',
                }}
              />
              <div className="absolute top-4 left-4 inline-flex items-center gap-[6px] rounded-full bg-[#FEF9F0]/90 px-3 py-1 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] backdrop-blur-[12px] dark:bg-[#181715]/90">
                <Star
                  className="h-3 w-3 text-[#805533] dark:text-[#D9A94E]"
                  strokeWidth={2}
                />
                <span className="font-mono text-[11px] font-semibold uppercase leading-4 tracking-[0.55px] text-[#07241A] dark:text-[#F3EFEA]">
                  CURATOR&apos;S HIGHLIGHT
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between bg-white p-6 dark:bg-[#181715]">
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-medium uppercase leading-4 tracking-[1.1px] text-[#805533] dark:text-[#D9A94E]">
                    {spotlightCategory}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
                    <Clock className="h-[13px] w-[13px]" />
                    {spotlightReadTime}
                  </span>
                </div>

                <h2
                  className="mb-3 font-display text-3xl font-normal leading-[1.18] tracking-[-0.66px] text-[#07241A] sm:text-[36px] lg:text-[44px] lg:leading-[52px] dark:text-[#F3EFEA]"
                  style={{ fontVariationSettings: "'opsz' 44" }}
                >
                  <Link
                    to={spotlightHref}
                    className="transition-colors hover:text-[#1E3A2F] dark:hover:text-[#AECEBE]"
                  >
                    {spotlightTitle}
                  </Link>
                </h2>

                <p className="max-w-[576px] font-sans text-[15px] font-normal leading-6 text-[#424844] dark:text-[#B4B0A7]">
                  {spotlightExcerpt}
                </p>
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3EDE4] font-mono text-xs font-semibold text-[#07241A] dark:bg-[#262422] dark:text-[#F3EFEA]">
                    {spotlightInitials || 'AU'}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] text-[#07241A] dark:text-[#F3EFEA]">
                      {spotlightAuthor}
                    </span>
                    <span className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
                      {spotlightDate}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleSaveSpotlight}
                    aria-label={
                      isSpotlightSaved ? 'Remove bookmark' : 'Bookmark article'
                    }
                    aria-pressed={isSpotlightSaved}
                    className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#F3EDE4] text-[#07241A] transition-colors hover:bg-[#EAE2D6] dark:bg-[#262422] dark:text-[#F3EFEA] dark:hover:bg-[#302D2A]"
                  >
                    <Bookmark
                      className="h-4 w-4"
                      fill={isSpotlightSaved ? 'currentColor' : 'none'}
                    />
                  </button>
                  <Link
                    to={spotlightHref}
                    className="inline-flex h-10 items-center gap-[6px] rounded-[8px] bg-[#07241A] px-4 py-[10px] font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] text-white shadow-[0px_1px_2px_rgba(0,0,0,0.05)] transition-opacity hover:opacity-90 dark:bg-[#AECEBE] dark:text-[#121110]"
                  >
                    <span>Start Reading Essay</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          </article>
        </section>
      ) : null}

      <section className="w-full pt-4 pb-2">
        <div className="flex w-full flex-col items-start gap-2">
          <div className="flex w-full flex-wrap items-center gap-2">
            <div className="relative h-[44px] min-w-[240px] flex-1 rounded-[8px] bg-white shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#181715]">
              <Search className="pointer-events-none absolute left-[14px] top-1/2 h-[14.25px] w-[14.25px] -translate-y-1/2 text-[#727974] dark:text-[#B4B0A7]" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setRequestedPage(1);
                }}
                placeholder="Search manuscripts, thesis topics, fellows, or keywords... (Press ⌘K or /)"
                aria-label="Search articles"
                className="h-full w-full rounded-[8px] border-0 bg-transparent py-3 pr-[76px] pl-10 font-sans text-[13px] font-normal leading-4 text-[#07241A] placeholder:text-[#727974] focus:outline-none focus:ring-2 focus:ring-[#07241A]/20 dark:text-[#F3EFEA] dark:placeholder:text-[#B4B0A7] dark:focus:ring-[#AECEBE]/30"
              />
              <div className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-[6px]">
                <kbd className="inline-flex h-[19px] items-center rounded-[4px] bg-[#F3EDE4] px-[6px] py-[2px] font-mono text-[10px] font-normal leading-[15px] text-[#727974] dark:bg-[#262422] dark:text-[#B4B0A7]">
                  ⌘K
                </kbd>
                <kbd className="inline-flex h-[19px] items-center rounded-[4px] bg-[#F3EDE4] px-[6px] py-[2px] font-mono text-[10px] font-normal leading-[15px] text-[#727974] dark:bg-[#262422] dark:text-[#B4B0A7]">
                  /
                </kbd>
              </div>
            </div>

            <div className="relative min-w-[225px]">
              <select
                value={sortBy}
                onChange={(event) => {
                  setSortBy(
                    event.target.value as
                      | 'curated'
                      | 'newest'
                      | 'oldest'
                      | 'title'
                  );
                  setRequestedPage(1);
                }}
                aria-label="Sort articles"
                className="h-[44px] w-full appearance-none rounded-[8px] border-0 bg-white pr-8 pl-3 font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] text-[#1D1C16] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] focus:outline-none focus:ring-2 focus:ring-[#07241A]/20 dark:bg-[#181715] dark:text-[#F3EFEA] dark:focus:ring-[#AECEBE]/30"
              >
                <option value="curated">Curated &amp; Most Deliberated</option>
                <option value="newest">Newest Dispatches</option>
                <option value="oldest">Earliest Archive</option>
                <option value="title">Alphabetical (A–Z)</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-[9px] w-[9px] -translate-y-1/2 text-[#727974] dark:text-[#B4B0A7]" />
            </div>

            <div
              className="flex h-[40px] w-[76px] shrink-0 items-center rounded-[8px] bg-[#F3EDE4] p-[2px] shadow-[inset_0px_2px_4px_rgba(0,0,0,0.05)] dark:bg-[#1E1C19]"
              role="group"
              aria-label="View mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={cn(
                  'flex h-[36px] w-[36px] items-center justify-center rounded-[6px] transition-colors',
                  viewMode === 'grid'
                    ? 'bg-white text-[#07241A] shadow-xs dark:bg-[#2A2723] dark:text-[#F3EFEA]'
                    : 'bg-transparent text-[#727974] hover:text-[#07241A] dark:text-[#B4B0A7] dark:hover:text-[#F3EFEA]'
                )}
              >
                <LayoutGrid className="h-[14.25px] w-[14.25px]" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                className={cn(
                  'flex h-[36px] w-[36px] items-center justify-center rounded-[6px] transition-colors',
                  viewMode === 'list'
                    ? 'bg-white text-[#07241A] shadow-xs dark:bg-[#2A2723] dark:text-[#F3EFEA]'
                    : 'bg-transparent text-[#727974] hover:text-[#07241A] dark:text-[#B4B0A7] dark:hover:text-[#F3EFEA]'
                )}
              >
                <List className="h-[14.25px] w-[14.25px]" />
              </button>
            </div>
          </div>

          <div className="flex h-[36px] w-full items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categoryFilters.map((category) => {
              const isActive = activeCategory === category.name;
              return (
                <button
                  key={category.name}
                  type="button"
                  onClick={() => {
                    setActiveCategory(category.name);
                    setRequestedPage(1);
                  }}
                  className={cn(
                    'inline-flex h-[28px] shrink-0 items-center gap-[6px] rounded-full px-[14px] py-[6px] font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] whitespace-nowrap transition-colors',
                    isActive
                      ? 'bg-[#07241A] text-white dark:bg-[#AECEBE] dark:text-[#121110]'
                      : 'bg-white text-[#424844] hover:text-[#07241A] dark:bg-[#181715] dark:text-[#B4B0A7] dark:hover:text-[#F3EFEA]'
                  )}
                >
                  <span>{category.name}</span>
                  <span
                    className={cn(
                      'inline-flex h-4 items-center rounded-full px-[6px] font-mono text-[10px] leading-4 tracking-[0.24px]',
                      isActive
                        ? 'bg-white/20 font-bold text-white dark:bg-black/15 dark:text-[#121110]'
                        : 'bg-[#F3EDE4] font-semibold text-[#424844] dark:bg-[#262422] dark:text-[#B4B0A7]'
                    )}
                  >
                    {category.count}
                  </span>
                </button>
              );
            })}
          </div>

          {topicalThreads.length > 0 ? (
            <div className="flex w-full flex-wrap items-center gap-2 pt-[2px]">
              <span className="font-mono text-[11px] font-medium uppercase leading-4 tracking-[0.55px] text-[#727974] dark:text-[#B4B0A7]">
                TOPICAL THREADS:
              </span>
              {topicalThreads.map((tagName, index) => {
                const normalizedLabel = tagName.startsWith('#')
                  ? tagName
                  : `#${tagName}`;
                const isSelected = activeTag === tagName;
                return (
                  <span key={tagName} className="inline-flex items-center gap-2">
                    {index > 0 ? (
                      <span
                        aria-hidden
                        className="font-sans text-[12px] text-[#727974] dark:text-[#B4B0A7]"
                      >
                        •
                      </span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTag((current) =>
                          current === tagName ? null : tagName
                        );
                        setRequestedPage(1);
                      }}
                      className={cn(
                        'font-mono text-[11px] font-medium leading-4 tracking-[0.55px] underline underline-offset-2 transition-colors',
                        isSelected
                          ? 'font-semibold text-[#805533] dark:text-[#D9A94E]'
                          : 'text-[#07241A] hover:text-[#805533] dark:text-[#F3EFEA] dark:hover:text-[#AECEBE]'
                      )}
                    >
                      {normalizedLabel}
                    </button>
                  </span>
                );
              })}
              {activeTag ? (
                <button
                  type="button"
                  onClick={() => setActiveTag(null)}
                  className="ml-1 font-mono text-[10px] uppercase tracking-[0.55px] text-[#727974] hover:text-[#07241A] dark:text-[#B4B0A7] dark:hover:text-[#F3EFEA]"
                >
                  (clear)
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      <section className="flex w-full flex-col gap-6 py-4">
        <div
          className={cn(
            'w-full',
            viewMode === 'grid'
              ? 'grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'
              : 'flex flex-col gap-6'
          )}
        >
          {isLoading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <Card
                key={index}
                className="overflow-hidden border-border/70 bg-card/90 shadow-soft"
              >
                <Skeleton className="h-[207px] w-full rounded-none" />
                <CardHeader className="space-y-3">
                  <Skeleton className="h-6 w-24 rounded-full" />
                  <Skeleton className="h-8 w-4/5 rounded-[12px]" />
                  <Skeleton className="h-16 w-full rounded-[12px]" />
                </CardHeader>
              </Card>
            ))
          ) : isError ? (
            <Card className="border-border/70 bg-card/90 shadow-soft md:col-span-2 lg:col-span-3">
              <CardHeader>
                <CardTitle className="text-2xl">Unable to load stories</CardTitle>
                <CardDescription>
                  Check that the API server is running, then refresh this page.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : filteredPosts.length === 0 ? (
            <Card className="border-border/70 bg-card/90 shadow-soft md:col-span-2 lg:col-span-3">
              <CardHeader>
                <CardTitle className="text-2xl">
                  No matching articles found
                </CardTitle>
                <CardDescription>
                  Try adjusting your search query, category pill, or topical
                  thread filter.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            paginatedPosts.map((post) => {
              const formattedDate = new Date(
                post.publishedAt
              ).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });
              const readTimeLabel = post.readTime.includes('read')
                ? post.readTime
                : `${post.readTime} read`;

              return (
                <article
                  key={post.id}
                  className={cn(
                    'group flex overflow-hidden rounded-[12px] bg-white shadow-[0px_1px_2px_rgba(0,0,0,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:bg-[#181715]',
                    viewMode === 'grid'
                      ? 'min-h-[453px] flex-col'
                      : 'flex-col md:min-h-[220px] md:flex-row'
                  )}
                >
                  <div
                    className={cn(
                      'relative shrink-0 overflow-hidden bg-[#F3EDE4] dark:bg-[#262422]',
                      viewMode === 'grid'
                        ? 'h-[207px] w-full'
                        : 'h-[207px] w-full md:h-auto md:w-[320px]'
                    )}
                  >
                    {post.featuredImageUrl ? (
                      <CoverMedia
                        src={post.featuredImageUrl}
                        alt={post.title}
                        variant="card"
                        className="transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-[#1E3A2F]/20 via-[#F3EDE4] to-[#E8EFEA] dark:from-[#1E3A2F]/40 dark:via-[#262422] dark:to-[#181715]" />
                    )}
                    <span className="absolute top-3 left-3 rounded-full bg-[#FEF9F0]/90 px-[10px] py-1 font-mono text-[11px] font-semibold uppercase leading-4 tracking-[0.55px] text-[#07241A] backdrop-blur-[4px] dark:bg-[#181715]/90 dark:text-[#F3EFEA]">
                      {post.category}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                    <div>
                      <div className="mb-[6px] flex items-center justify-between gap-2 font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
                        <span className="truncate">{post.author}</span>
                        <span className="shrink-0">{readTimeLabel}</span>
                      </div>

                      <h3 className="mb-[6px] line-clamp-3 font-brand text-[21px] font-semibold leading-[29px] text-[#07241A] dark:text-[#F3EFEA]">
                        <Link
                          to={`/posts/${post.id}`}
                          className="transition-colors hover:text-[#1E3A2F] dark:hover:text-[#AECEBE]"
                        >
                          {post.title}
                        </Link>
                      </h3>

                      <p className="line-clamp-3 font-sans text-[13px] font-normal leading-[21px] text-[#424844] dark:text-[#B4B0A7]">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-2">
                      <span className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#727974] dark:text-[#B4B0A7]">
                        {formattedDate}
                      </span>
                      <Link
                        to={`/posts/${post.id}`}
                        className="inline-flex items-center gap-1 font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] text-[#07241A] transition-colors hover:text-[#1E3A2F] dark:text-[#F3EFEA] dark:hover:text-[#AECEBE]"
                      >
                        <span>Read Essay</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {filteredPosts.length > 0 ? (
          <div className="flex w-full flex-wrap items-center justify-between gap-4 pt-4">
            <p className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
              Showing {(currentPage - 1) * postsPerPage + 1}–
              {Math.min(currentPage * postsPerPage, filteredPosts.length)} of{' '}
              {filteredPosts.length} archived dispatches
            </p>

            <nav
              aria-label="Catalog pagination"
              className="flex items-center gap-[6px]"
            >
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() =>
                  setRequestedPage((page) => Math.max(1, page - 1))
                }
                aria-label="Previous page"
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-[8px] font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] transition-colors',
                  currentPage === 1
                    ? 'cursor-not-allowed bg-[#F3EDE4] text-[#727974] opacity-50 dark:bg-[#1E1C19] dark:text-[#B4B0A7]'
                    : 'bg-[#F3EDE4] text-[#07241A] hover:bg-[#EAE2D6] dark:bg-[#1E1C19] dark:text-[#F3EFEA] dark:hover:bg-[#2A2723]'
                )}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              {paginationTokens.map((token) =>
                typeof token === 'number' ? (
                  <button
                    key={token}
                    type="button"
                    onClick={() => setRequestedPage(token)}
                    aria-current={token === currentPage ? 'page' : undefined}
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-[8px] font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] transition-colors',
                      token === currentPage
                        ? 'bg-[#07241A] text-white dark:bg-[#AECEBE] dark:text-[#121110]'
                        : 'bg-[#F3EDE4] text-[#1D1C16] hover:bg-[#EAE2D6] dark:bg-[#1E1C19] dark:text-[#F3EFEA] dark:hover:bg-[#2A2723]'
                    )}
                  >
                    {token}
                  </button>
                ) : (
                  <span
                    key={token}
                    className="px-2 font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#727974] dark:text-[#B4B0A7]"
                  >
                    ...
                  </span>
                )
              )}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setRequestedPage((page) => Math.min(totalPages, page + 1))
                }
                aria-label="Next page"
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-[8px] font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] transition-colors',
                  currentPage === totalPages
                    ? 'cursor-not-allowed bg-[#F3EDE4] text-[#727974] opacity-50 dark:bg-[#1E1C19] dark:text-[#B4B0A7]'
                    : 'bg-[#F3EDE4] text-[#07241A] hover:bg-[#EAE2D6] dark:bg-[#1E1C19] dark:text-[#F3EFEA] dark:hover:bg-[#2A2723]'
                )}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </nav>
          </div>
        ) : null}
      </section>

      <section className="w-full py-6">
        <div className="relative w-full overflow-hidden rounded-[12px] bg-[#07241A] p-6 shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] sm:p-10 dark:border dark:border-[#27392F]">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -bottom-16 z-0 h-[320px] w-[320px] rounded-full bg-[#1E3A2F]/40 blur-[64px]"
          />

          <div className="relative z-[1] flex w-full flex-col items-start justify-between gap-8 lg:flex-row lg:items-center lg:gap-12">
            <div className="max-w-[576px]">
              <p className="mb-1 font-mono text-[11px] font-medium uppercase leading-4 tracking-[1.1px] text-[#AECEBE]">
                THE WEEKLY POST
              </p>
              <h3
                className="mb-3 font-display text-2xl font-medium leading-tight tracking-[-0.32px] text-white sm:text-[32px] sm:leading-[40px]"
                style={{ fontVariationSettings: "'opsz' 32" }}
              >
                Receive the Sunday Folio: Thought delivered at dawn.
              </h3>
              <p className="font-sans text-[15px] font-normal leading-6 text-[#AECEBE]">
                One meticulously distilled philosophical or design monograph,
                hand-selected by our Senior Fellows, without algorithms or
                algorithmic churn.
              </p>
            </div>

            <div className="flex w-full max-w-[448px] flex-col items-start gap-2">
              <form
                onSubmit={handleNewsletterSubmit}
                className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:gap-1"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(event) => {
                    setNewsletterEmail(event.target.value);
                    if (newsletterSubscribed) {
                      setNewsletterSubscribed(false);
                    }
                  }}
                  placeholder="Enter your reading address..."
                  aria-label="Email address for Sunday Folio"
                  className="h-[44px] flex-1 rounded-[8px] border-0 bg-white px-4 py-[14px] font-sans text-[13px] font-normal leading-4 text-[#07241A] shadow-[inset_0px_2px_4px_rgba(0,0,0,0.05)] placeholder:text-[#727974] focus:outline-none focus:ring-2 focus:ring-[#AECEBE] dark:bg-[#121110] dark:text-[#F3EFEA] dark:placeholder:text-[#B4B0A7] dark:ring-1 dark:ring-white/10"
                />
                <button
                  type="submit"
                  className="h-[44px] shrink-0 whitespace-nowrap rounded-[8px] bg-[#805533] px-6 font-sans text-[12px] font-semibold leading-4 tracking-[0.24px] text-white shadow-[0px_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#6E482B] dark:bg-[#9A6842] dark:hover:bg-[#805533]"
                >
                  {newsletterSubscribed ? 'Subscribed' : 'Subscribe Folio'}
                </button>
              </form>
              <p className="font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#86A496]">
                {newsletterSubscribed
                  ? 'Thank you — your address is queued for the next Sunday Folio.'
                  : 'Delivered every Sunday 06:00 UTC. Strict archival privacy; unsubscribe anytime.'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
