import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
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

export function BlogIndexPage() {
  const { data: feed } = useBlogFeed();
  const { data: posts = [], isLoading, isError } = usePosts();
  const categories = useMemo(
    () => feed?.categories ?? [],
    [feed?.categories]
  );
  const tags = useMemo(() => feed?.tags ?? [], [feed?.tags]);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<
    'curated' | 'newest' | 'oldest' | 'title'
  >('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeCategory, setActiveCategory] = useState('All Articles');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [requestedPage, setRequestedPage] = useState(1);
  const postsPerPage = 9;

  const categoryFilters = useMemo(() => {
    const items =
      categories.length > 0
        ? categories.map((category) => ({
            name: category.name,
            count:
              category.postCount > 0
                ? category.postCount
                : posts.filter((post) => post.category === category.name)
                    .length,
          }))
        : [...new Set(posts.map((post) => post.category))]
            .sort()
            .map((name) => ({
              name,
              count: posts.filter((post) => post.category === name).length,
            }));

    return [{ name: 'All Articles', count: posts.length }, ...items];
  }, [categories, posts]);

  const topicalThreads = useMemo(() => {
    if (tags.length > 0) {
      return tags.slice(0, 8).map((tag) => tag.name);
    }
    return [...new Set(posts.flatMap((post) => post.tags))].slice(0, 8);
  }, [posts, tags]);

  const filteredPosts = useMemo(() => {
    const normalizedQuery = searchTerm.trim().toLowerCase();

    const filtered = posts.filter((post) => {
      const matchesSearch =
        normalizedQuery.length === 0 ||
        `${post.title} ${post.excerpt} ${post.category} ${post.author} ${post.tags.join(' ')}`
          .toLowerCase()
          .includes(normalizedQuery);

      const matchesCategory =
        activeCategory === 'All Articles' || post.category === activeCategory;

      const matchesTag =
        activeTag === null ||
        post.tags.some((tag) => tag.toLowerCase() === activeTag.toLowerCase());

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
  }, [activeCategory, activeTag, posts, searchTerm, sortBy]);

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

  return (
    <div className="space-y-8">
      <section className="flex w-full max-w-[896px] flex-col items-start gap-2 pt-2">
        <span className="inline-flex items-center gap-[6px] rounded-full bg-[#07241A]/5 px-[10px] py-[2px] dark:bg-[#AECEBE]/10">
          <span className="h-[6px] w-[6px] shrink-0 rounded-full bg-[#07241A] dark:bg-[#AECEBE]" />
          <span className="font-mono text-[11px] font-medium uppercase leading-4 tracking-[1.1px] text-[#07241A] dark:text-[#F3EFEA]">
            ARCHIVE INDEX // {filteredPosts.length} PUBLISHED
          </span>
        </span>
        <h1
          className="font-display text-4xl font-normal leading-[1.15] tracking-[-1.2px] text-[#07241A] sm:text-[44px] dark:text-[#F3EFEA]"
          style={{ fontVariationSettings: "'opsz' 44" }}
        >
          Explore Published Articles
        </h1>
        <p className="max-w-[672px] font-sans text-[16px] font-normal leading-[26px] text-[#424844] dark:text-[#B4B0A7]">
          Browse the full catalog of published essays, monographs, and field
          dispatches by topic, author, or keyword.
        </p>
      </section>

      <section className="flex w-full flex-col items-start gap-3">
        <div className="flex w-full flex-wrap items-center gap-2">
          <div className="relative h-[44px] min-w-[240px] flex-1 rounded-[8px] bg-white shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#181715]">
            <Search className="pointer-events-none absolute left-[14px] top-1/2 h-[14.25px] w-[14.25px] -translate-y-1/2 text-[#727974] dark:text-[#B4B0A7]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setRequestedPage(1);
              }}
              placeholder="Search titles, authors, categories, or tags..."
              aria-label="Search articles"
              className="h-full w-full rounded-[8px] border-0 bg-transparent py-3 pr-4 pl-10 font-sans text-[13px] font-normal leading-4 text-[#07241A] placeholder:text-[#727974] focus:outline-none focus:ring-2 focus:ring-[#07241A]/20 dark:text-[#F3EFEA] dark:placeholder:text-[#B4B0A7] dark:focus:ring-[#AECEBE]/30"
            />
          </div>

          <div className="relative min-w-[215px]">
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
              <option value="newest">Newest Dispatches</option>
              <option value="curated">Curated &amp; Most Deliberated</option>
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
      </section>

      <section className="flex w-full flex-col gap-6 pb-4">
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
                <CardTitle className="text-2xl">
                  Unable to load stories
                </CardTitle>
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

                      <h2 className="mb-[6px] line-clamp-3 font-brand text-[21px] font-semibold leading-[29px] text-[#07241A] dark:text-[#F3EFEA]">
                        <Link
                          to={`/posts/${post.id}`}
                          className="transition-colors hover:text-[#1E3A2F] dark:hover:text-[#AECEBE]"
                        >
                          {post.title}
                        </Link>
                      </h2>

                      <p className="line-clamp-3 font-sans text-[13px] font-normal leading-5 text-[#424844] dark:text-[#B4B0A7]">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-[#EAE5DE]/60 pt-3 dark:border-white/[0.06]">
                      <span className="font-mono text-[11px] font-medium text-[#727974] dark:text-[#B4B0A7]">
                        {formattedDate}
                      </span>
                      <Link
                        to={`/posts/${post.id}`}
                        className="inline-flex items-center gap-1 font-sans text-[12px] font-semibold text-[#07241A] transition-colors hover:text-[#805533] dark:text-[#AECEBE] dark:hover:text-[#F4BB92]"
                      >
                        <span>Read essay</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {totalPages > 1 ? (
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRequestedPage((page) => Math.max(1, page - 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-white text-[#07241A] shadow-xs transition-colors hover:bg-[#F3EDE4] disabled:opacity-40 dark:bg-[#181715] dark:text-[#F3EFEA] dark:hover:bg-[#262422]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-3 font-mono text-xs text-[#424844] dark:text-[#B4B0A7]">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() =>
                setRequestedPage((page) => Math.min(totalPages, page + 1))
              }
              disabled={currentPage === totalPages}
              aria-label="Next page"
              className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-white text-[#07241A] shadow-xs transition-colors hover:bg-[#F3EDE4] disabled:opacity-40 dark:bg-[#181715] dark:text-[#F3EFEA] dark:hover:bg-[#262422]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
