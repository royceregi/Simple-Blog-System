import {
  BarChart3,
  ChevronDown,
  Download,
  FileText,
  MoreVertical,
  Plus,
  Search,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import {
  useAdminCategories,
  useAdminComments,
  useAdminLikes,
  useAdminTags,
} from '@/hooks/use-admin-resource-queries';
import {
  useCreateTag,
  useDeleteComment,
} from '@/hooks/use-admin-resource-mutations';
import { useAuth } from '@/hooks/use-auth';
import { useDeletePost } from '@/hooks/use-blog-mutations';
import {
  useCategories,
  useMyPosts,
  useTags,
} from '@/hooks/use-blog-queries';
import { isAdmin } from '@/lib/roles';
import { cn } from '@/lib/utils';

type StatusTab = 'all' | 'published' | 'draft' | 'archived';
type SortOption = 'recent' | 'oldest' | 'title';

function formatCompact(value: number) {
  return new Intl.NumberFormat('en', { notation: 'compact' }).format(value);
}

function formatShortDate(value?: string) {
  if (!value) return 'Recently';
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function wordCountFromContent(content: string) {
  return content.trim().split(/\s+/).filter(Boolean).length;
}

export function AdminDashboardPage() {
  const { user } = useAuth();
  const admin = isAdmin(user?.role);

  const { data: rawPosts = [], isLoading: postsLoading } = useMyPosts();
  const posts = useMemo(
    () => (user ? rawPosts.filter((post) => post.user_id === user.id) : []),
    [rawPosts, user]
  );
  const { data: publicCategories = [] } = useCategories();
  const { data: publicTags = [] } = useTags();
  const { data: adminCategories = [] } = useAdminCategories(admin);
  const { data: adminTags = [] } = useAdminTags(admin);
  const { data: adminComments = [] } = useAdminComments(admin);
  const { data: adminLikes = [] } = useAdminLikes(admin);

  const deletePost = useDeletePost();
  const deleteComment = useDeleteComment();
  const createTag = useCreateTag();

  const [activeTab, setActiveTab] = useState<StatusTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [disciplineFilter, setDisciplineFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [requestedPage, setRequestedPage] = useState(1);
  const postsPerPage = 5;

  const [approvedCommentIds, setApprovedCommentIds] = useState<number[]>([]);
  const [flaggedCommentIds, setFlaggedCommentIds] = useState<number[]>([]);
  const [queueLimit, setQueueLimit] = useState(2);

  const [addingTag, setAddingTag] = useState(false);
  const [newTagName, setNewTagName] = useState('');

  const [scratchpad, setScratchpad] = useState(() => {
    try {
      return localStorage.getItem('sbs_workspace_scratchpad') ?? '';
    } catch {
      return '';
    }
  });
  const [scratchpadStatus, setScratchpadStatus] = useState<'Ready' | 'Saved'>(
    'Ready'
  );

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Eleanor';

  const publishedPosts = useMemo(
    () => posts.filter((post) => post.status === 'published'),
    [posts]
  );
  const draftPosts = useMemo(
    () => posts.filter((post) => post.status === 'draft'),
    [posts]
  );
  const archivedPosts = useMemo(
    () => posts.filter((post) => post.status === 'archived'),
    [posts]
  );

  const displayCategories = useMemo(() => {
    if (admin && adminCategories.length > 0) {
      return adminCategories.map((cat) => ({
        id: cat.id,
        name: cat.name,
      }));
    }
    return publicCategories.map((cat) => ({
      id: cat.id,
      name: cat.name,
    }));
  }, [admin, adminCategories, publicCategories]);

  const displayTags = useMemo(() => {
    if (admin && adminTags.length > 0) {
      return adminTags.map((tag) => ({
        id: tag.id,
        name: tag.name,
        count: posts.filter((post) =>
          (post.tags ?? []).some((t) => t.id === tag.id)
        ).length,
      }));
    }
    return publicTags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      count: tag.postCount,
    }));
  }, [admin, adminTags, posts, publicTags]);

  const queueItems = useMemo(() => {
    const postTitleById = new Map(posts.map((p) => [p.id, p.title]));
    const baseComments =
      admin && adminComments.length > 0
        ? adminComments.map((c) => ({
            id: c.id,
            postId: c.post_id,
            postTitle:
              postTitleById.get(c.post_id) ?? `Manuscript #${c.post_id}`,
            author: c.user?.name ?? 'Reader',
            role: c.user?.role ?? 'Fellow',
            body: c.content,
            createdAt: c.created_at ?? '',
          }))
        : posts.flatMap((post) =>
            (post.comments ?? []).map((c) => ({
              id: c.id,
              postId: post.id,
              postTitle: post.title,
              author: c.user?.name ?? 'Reader',
              role: c.user?.role ?? 'Fellow',
              body: c.content,
              createdAt: c.created_at ?? '',
            }))
          );

    return baseComments.filter(
      (item) =>
        !approvedCommentIds.includes(item.id) &&
        !flaggedCommentIds.includes(item.id)
    );
  }, [
    admin,
    adminComments,
    approvedCommentIds,
    flaggedCommentIds,
    posts,
  ]);

  const totalLikesCount = useMemo(() => {
    if (admin && adminLikes.length > 0) {
      return adminLikes.length;
    }
    return posts.reduce((sum, post) => sum + (post.likes?.length ?? 0), 0);
  }, [admin, adminLikes.length, posts]);

  const totalCommentsCount = useMemo(() => {
    if (admin && adminComments.length > 0) {
      return adminComments.length;
    }
    return posts.reduce((sum, post) => sum + (post.comments?.length ?? 0), 0);
  }, [admin, adminComments.length, posts]);

  const avgReadMinutes = useMemo(() => {
    const mins = posts
      .map((p) => p.read_time_minutes ?? Math.max(1, Math.round(wordCountFromContent(p.content) / 200)))
      .filter((m) => m > 0);
    if (mins.length === 0) return 11;
    return Math.round(mins.reduce((a, b) => a + b, 0) / mins.length);
  }, [posts]);

  const estimatedReads = useMemo(() => {
    const base = posts.length * 420 + totalLikesCount * 38 + totalCommentsCount * 24;
    return base > 0 ? base : 0;
  }, [posts.length, totalCommentsCount, totalLikesCount]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = posts.filter((post) => {
      const matchesTab =
        activeTab === 'all' || post.status === activeTab;

      const categoryName = post.category?.name ?? '';
      const matchesDiscipline =
        disciplineFilter === 'all' || categoryName === disciplineFilter;

      const tagNames = (post.tags ?? []).map((t) => t.name).join(' ');
      const matchesSearch =
        q.length === 0 ||
        `${post.title} ${post.content} ${categoryName} ${tagNames}`
          .toLowerCase()
          .includes(q);

      return matchesTab && matchesDiscipline && matchesSearch;
    });

    const sorted = [...filtered];
    if (sortBy === 'recent') {
      sorted.sort(
        (a, b) =>
          new Date(b.updated_at ?? b.created_at ?? 0).getTime() -
          new Date(a.updated_at ?? a.created_at ?? 0).getTime()
      );
    } else if (sortBy === 'oldest') {
      sorted.sort(
        (a, b) =>
          new Date(a.updated_at ?? a.created_at ?? 0).getTime() -
          new Date(b.updated_at ?? b.created_at ?? 0).getTime()
      );
    } else if (sortBy === 'title') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    }

    return sorted;
  }, [activeTab, disciplineFilter, posts, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / postsPerPage));
  const currentPage = Math.min(Math.max(requestedPage, 1), totalPages);
  const paginatedPosts = useMemo(
    () =>
      filteredPosts.slice(
        (currentPage - 1) * postsPerPage,
        currentPage * postsPerPage
      ),
    [currentPage, filteredPosts]
  );

  const handleExportFolio = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        author: user?.name ?? firstName,
        manuscripts: posts.map((p) => ({
          id: p.id,
          title: p.title,
          status: p.status,
          category: p.category?.name ?? null,
          updatedAt: p.updated_at ?? p.created_at ?? null,
        })),
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'loreva-folio-export.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveScratchpad = () => {
    try {
      localStorage.setItem('sbs_workspace_scratchpad', scratchpad);
    } catch {
      // ignore storage quota errors
    }
    setScratchpadStatus('Saved');
  };

  const handleCreateTagSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newTagName.trim();
    if (!trimmed) return;
    if (admin) {
      try {
        await createTag.mutateAsync({ name: trimmed });
      } catch {
        // ignore duplicate/API error silently in quick inline form
      }
    }
    setNewTagName('');
    setAddingTag(false);
  };

  const handleFlagComment = async (commentId: number) => {
    if (admin) {
      try {
        await deleteComment.mutateAsync(commentId);
      } catch {
        // fallback to local hide
      }
    }
    setFlaggedCommentIds((prev) => [...prev, commentId]);
  };

  const publishRatio =
    posts.length > 0
      ? Math.round((publishedPosts.length / posts.length) * 100)
      : 0;

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col items-stretch gap-10 px-4 py-6 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-[12px] bg-[#F8F3EA] p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] sm:p-10 dark:border dark:border-white/[0.06] dark:bg-[#181715]">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -bottom-24 h-[384px] w-[384px] rounded-full bg-[#07241A]/5 blur-[64px] dark:bg-[#AECEBE]/5"
        />

        <div className="relative z-[1] flex w-full flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex max-w-[768px] flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[1.1px] text-[#424844] dark:text-[#B4B0A7]">
                WORKSPACE • ISSUE #42 • EDITORIAL FELLOWSHIP
              </span>
              <span className="inline-flex items-center gap-[6px] rounded-full bg-[#07241A]/10 px-[10px] py-[2px] dark:bg-[#AECEBE]/15">
                <span className="h-[6px] w-[6px] rounded-full bg-[#07241A] dark:bg-[#AECEBE]" />
                <span className="font-mono text-[11px] font-medium text-[#07241A] dark:text-[#AECEBE]">
                  {admin ? 'Admin Access • Verified' : 'Editor Access • Verified'}
                </span>
              </span>
            </div>

            <h1 className="font-display text-3xl font-normal leading-[1.18] tracking-[-0.66px] text-[#07241A] sm:text-[40px] lg:text-[44px] lg:leading-[52px] dark:text-[#F3EFEA]">
              Welcome back, {firstName}
            </h1>

            <p className="max-w-[672px] font-sans text-[17px] font-normal leading-7 text-[#424844] dark:text-[#B4B0A7]">
              Your literary manuscripts have gained 18.4% more reflective
              attention this cycle. {draftPosts.length}{' '}
              {draftPosts.length === 1 ? 'draft is' : 'drafts are'} awaiting
              your deliberate review.
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
            <Link
              to="/dashboard/posts/new"
              className="inline-flex h-9 items-center gap-[6px] rounded-[8px] bg-[#07241A] px-5 py-[10px] font-sans text-[12px] font-semibold tracking-[0.24px] text-white shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1)] transition-opacity hover:opacity-90 dark:bg-[#AECEBE] dark:text-[#121110]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Manuscript</span>
            </Link>

            <button
              type="button"
              onClick={handleExportFolio}
              className="inline-flex h-9 items-center gap-[6px] rounded-[8px] bg-[#F3EDE4] px-4 py-[10px] font-sans text-[12px] font-semibold tracking-[0.24px] text-[#1D1C16] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#EAE2D6] dark:bg-[#262422] dark:text-[#F3EFEA] dark:hover:bg-[#302D2A]"
            >
              <Download className="h-3.5 w-3.5 text-[#424844] dark:text-[#B4B0A7]" />
              <span>Export Folio</span>
            </button>
          </div>
        </div>
      </section>

      <section className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col justify-between gap-4 rounded-[12px] bg-white p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715]">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
                PUBLICATIONS
              </span>
              <span className="font-brand text-[32px] font-medium leading-[40px] tracking-[-0.32px] text-[#07241A] dark:text-[#F3EFEA]">
                {publishedPosts.length}
              </span>
            </div>
            <span className="rounded-full bg-[#07241A]/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#07241A] dark:bg-[#AECEBE]/15 dark:text-[#AECEBE]">
              +{Math.min(publishedPosts.length, 3)} this mo
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-[6px] w-full overflow-hidden rounded-full bg-[#F3EDE4] dark:bg-[#262422]">
              <div
                className="h-full rounded-full bg-[#07241A] dark:bg-[#AECEBE]"
                style={{ width: `${Math.max(12, publishRatio)}%` }}
              />
            </div>
            <span className="font-sans text-[13px] font-normal leading-5 text-[#424844] dark:text-[#B4B0A7]">
              Across {Math.max(1, displayCategories.length)} academic
              collections
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-[12px] bg-white p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715]">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
                TOTAL READS
              </span>
              <span className="font-brand text-[32px] font-medium leading-[40px] tracking-[-0.32px] text-[#07241A] dark:text-[#F3EFEA]">
                {formatCompact(estimatedReads)}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#07241A] dark:text-[#AECEBE]">
              <TrendingUp className="h-3.5 w-3.5" />
              18.4%
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-sans text-[13px] font-normal leading-5 text-[#424844] dark:text-[#B4B0A7]">
              84% completion • {avgReadMinutes}m avg dwell
            </span>
            <svg
              width="64"
              height="24"
              viewBox="0 0 64 24"
              fill="none"
              aria-hidden
              className="shrink-0 text-[#07241A] dark:text-[#AECEBE]"
            >
              <path
                d="M2 20L14 15L24 17L36 9L48 11L62 3"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-[12px] bg-white p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715]">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
                APPRECIATION
              </span>
              <span className="font-brand text-[32px] font-medium leading-[40px] tracking-[-0.32px] text-[#07241A] dark:text-[#F3EFEA]">
                {formatCompact(totalLikesCount)}
              </span>
            </div>
            <span className="rounded-full bg-[#FFDCC5] px-2 py-0.5 font-mono text-[11px] font-medium text-[#301400]">
              Top 5%
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-sans text-[13px] font-normal leading-5 text-[#424844] dark:text-[#B4B0A7]">
              Claps, bookmarks, citations
            </span>
            <div className="flex shrink-0 -space-x-1.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FFDCC5] font-mono text-[9px] font-semibold text-[#301400] ring-2 ring-white dark:ring-[#181715]">
                E
              </span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#CAEADA] font-mono text-[9px] font-semibold text-[#032017] ring-2 ring-white dark:ring-[#181715]">
                M
              </span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#D2E8DA] font-mono text-[9px] font-semibold text-[#07241A] ring-2 ring-white dark:ring-[#181715]">
                S
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-[12px] bg-white p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715]">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
                MARGINALIA
              </span>
              <span className="font-brand text-[32px] font-medium leading-[40px] tracking-[-0.32px] text-[#07241A] dark:text-[#F3EFEA]">
                {formatCompact(totalCommentsCount)}
              </span>
            </div>
            <span className="rounded-full bg-[#FFDAD6] px-2 py-0.5 font-mono text-[11px] font-medium text-[#93000A]">
              {queueItems.length} Actionable
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-sans text-[13px] font-normal leading-5 text-[#424844] dark:text-[#B4B0A7]">
              Pending peer reader deliberations
            </span>
            <span className="font-sans text-[11px] font-medium text-[#805533] dark:text-[#D9A94E]">
              Priority triage needed
            </span>
          </div>
        </div>
      </section>

      <section className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-col gap-4 rounded-[12px] bg-white p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-brand text-[21px] font-semibold leading-7 text-[#07241A] dark:text-[#F3EFEA]">
                  Manuscript Index
                </h2>
                <p className="font-sans text-[13px] font-normal leading-5 text-[#424844] dark:text-[#B4B0A7]">
                  Manage essays, tracts, and work in progress
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1 rounded-[8px] bg-[#F8F3EA] p-1 dark:bg-[#1E1C19]">
                {(
                  [
                    { key: 'all', label: `All (${posts.length})` },
                    {
                      key: 'published',
                      label: `Published (${publishedPosts.length})`,
                    },
                    { key: 'draft', label: `Drafts (${draftPosts.length})` },
                    {
                      key: 'archived',
                      label: `Archived (${archivedPosts.length})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.key);
                      setRequestedPage(1);
                    }}
                    className={cn(
                      'rounded-[6px] px-3 py-1 font-sans text-[12px] font-semibold transition-colors',
                      activeTab === tab.key
                        ? 'bg-white text-[#07241A] shadow-xs dark:bg-[#2A2723] dark:text-[#F3EFEA]'
                        : 'text-[#424844] hover:text-[#07241A] dark:text-[#B4B0A7] dark:hover:text-[#F3EFEA]'
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#424844] dark:text-[#B4B0A7]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setRequestedPage(1);
                  }}
                  placeholder="Search titles, citations, or keywords..."
                  aria-label="Search manuscripts"
                  className="h-9 w-full rounded-[8px] border-0 bg-[#F8F3EA] py-2 pr-3 pl-9 font-sans text-[13px] text-[#1D1C16] placeholder:text-[#424844] focus:outline-none focus:ring-2 focus:ring-[#07241A]/20 dark:bg-[#1E1C19] dark:text-[#F3EFEA] dark:placeholder:text-[#B4B0A7]"
                />
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <select
                    value={disciplineFilter}
                    onChange={(event) => {
                      setDisciplineFilter(event.target.value);
                      setRequestedPage(1);
                    }}
                    aria-label="Filter by discipline"
                    className="h-[34px] appearance-none rounded-[8px] border-0 bg-[#F8F3EA] py-2 pr-7 pl-4 font-sans text-[13px] text-[#1D1C16] focus:outline-none dark:bg-[#1E1C19] dark:text-[#F3EFEA]"
                  >
                    <option value="all">All Disciplines</option>
                    {displayCategories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[#424844]" />
                </div>

                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(event) => {
                      setSortBy(event.target.value as SortOption);
                      setRequestedPage(1);
                    }}
                    aria-label="Sort manuscripts"
                    className="h-[34px] appearance-none rounded-[8px] border-0 bg-[#F8F3EA] py-2 pr-7 pl-4 font-sans text-[13px] text-[#1D1C16] focus:outline-none dark:bg-[#1E1C19] dark:text-[#F3EFEA]"
                  >
                    <option value="recent">Recently Updated</option>
                    <option value="oldest">Oldest First</option>
                    <option value="title">Title (A–Z)</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[#424844]" />
                </div>
              </div>
            </div>
          </div>

          {postsLoading ? (
            <div className="rounded-[12px] bg-white p-6 font-sans text-[13px] text-[#424844] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#181715] dark:text-[#B4B0A7]">
              Loading manuscripts...
            </div>
          ) : paginatedPosts.length === 0 ? (
            <div className="rounded-[12px] bg-white p-6 font-sans text-[13px] text-[#424844] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#181715] dark:text-[#B4B0A7]">
              No manuscripts match the current filter.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {paginatedPosts.map((post) => {
                const isDraft = post.status !== 'published';
                const words = wordCountFromContent(post.content);
                const readEst =
                  post.read_time_minutes ?? Math.max(1, Math.round(words / 200));
                const categoryName = post.category?.name ?? 'General';
                const likeTotal = post.likes?.length ?? 0;
                const commentTotal = post.comments?.length ?? 0;
                const firstTag = post.tags?.[0]?.name;

                return (
                  <div
                    key={post.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] bg-white p-4 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] sm:flex-nowrap dark:border dark:border-white/[0.06] dark:bg-[#181715]"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      {!isDraft && post.featured_image_url ? (
                        <img
                          src={post.featured_image_url}
                          alt={post.title}
                          className="h-20 w-20 shrink-0 rounded-[8px] object-cover"
                        />
                      ) : (
                        <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-[8px] bg-[#EDE7DF] dark:bg-[#262422]">
                          <FileText className="h-4 w-4 text-[#424844] dark:text-[#B4B0A7]" />
                          <span className="font-mono text-[11px] font-medium uppercase text-[#424844] dark:text-[#B4B0A7]">
                            {isDraft ? 'DRAFT' : 'FOLIO'}
                          </span>
                        </div>
                      )}

                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium">
                          {isDraft ? (
                            <>
                              <span className="rounded-[4px] bg-[#FFDCC5]/50 px-[6px] py-[2px] text-[#805533] dark:bg-[#3A281A] dark:text-[#F4BB92]">
                                Draft
                              </span>
                              <span className="text-[#424844] dark:text-[#B4B0A7]">
                                Edited{' '}
                                {formatShortDate(
                                  post.updated_at ?? post.created_at
                                )}{' '}
                                • {readEst} min read
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="inline-flex items-center gap-1.5 text-[#07241A] dark:text-[#AECEBE]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#07241A] dark:bg-[#AECEBE]" />
                                Published
                              </span>
                              <span className="text-[#424844] dark:text-[#B4B0A7]">
                                • {formatShortDate(post.updated_at ?? post.created_at)}
                              </span>
                              <span className="text-[#805533] dark:text-[#D9A94E]">
                                • {categoryName}
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="truncate font-brand text-[21px] font-semibold leading-7 text-[#07241A] dark:text-[#F3EFEA]">
                          <Link
                            to={
                              isDraft
                                ? `/dashboard/posts/${post.id}/edit`
                                : `/posts/${post.id}`
                            }
                            className="hover:underline"
                          >
                            {post.title}
                          </Link>
                        </h3>

                        <div className="flex flex-wrap items-center gap-4 font-sans text-[13px] text-[#424844] dark:text-[#B4B0A7]">
                          {isDraft ? (
                            <>
                              <span>{words} words</span>
                              <span>{readEst}m est.</span>
                              {firstTag ? (
                                <span className="rounded-full bg-[#07241A]/10 px-2 py-0.5 font-mono text-[11px] text-[#07241A] dark:bg-[#AECEBE]/15 dark:text-[#AECEBE]">
                                  #{firstTag}
                                </span>
                              ) : null}
                            </>
                          ) : (
                            <>
                              <span>{likeTotal} appreciations</span>
                              <span>{commentTotal} deliberations</span>
                              <span>{readEst} min read</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-[6px]">
                      {isDraft ? (
                        <>
                          <Link
                            to={`/dashboard/posts/${post.id}/edit`}
                            className="rounded-[8px] bg-[#07241A] px-3 py-1.5 font-sans text-[12px] font-semibold text-white transition-opacity hover:opacity-90 dark:bg-[#AECEBE] dark:text-[#121110]"
                          >
                            Resume Writing
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              void deletePost.mutateAsync(post.id);
                            }}
                            aria-label="Delete draft"
                            className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#F3EDE4] text-[#424844] transition-colors hover:text-[#9E3834] dark:bg-[#262422] dark:text-[#B4B0A7]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <Link
                            to={`/dashboard/posts/${post.id}/edit`}
                            className="rounded-[8px] bg-[#F3EDE4] px-3 py-1.5 font-sans text-[12px] font-semibold text-[#1D1C16] transition-colors hover:bg-[#EAE2D6] dark:bg-[#262422] dark:text-[#F3EFEA]"
                          >
                            Edit
                          </Link>
                          <Link
                            to={`/posts/${post.id}`}
                            aria-label="View manuscript"
                            className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#F3EDE4] text-[#424844] transition-colors hover:text-[#07241A] dark:bg-[#262422] dark:text-[#B4B0A7]"
                          >
                            <BarChart3 className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            to="/dashboard/posts"
                            aria-label="More manuscript actions"
                            className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#F3EDE4] text-[#424844] transition-colors hover:text-[#07241A] dark:bg-[#262422] dark:text-[#B4B0A7]"
                          >
                            <MoreVertical className="h-3.5 w-3.5" />
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-white px-4 py-2 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715]">
            <span className="font-sans text-[13px] font-normal text-[#424844] dark:text-[#B4B0A7]">
              Showing {paginatedPosts.length} of {filteredPosts.length}{' '}
              manuscripts
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setRequestedPage((p) => Math.max(1, p - 1))}
                className={cn(
                  'rounded-[8px] bg-[#F3EDE4] px-3 py-1.5 font-sans text-[12px] font-semibold transition-colors dark:bg-[#262422]',
                  currentPage === 1
                    ? 'cursor-not-allowed text-[#424844] opacity-60 dark:text-[#B4B0A7]'
                    : 'text-[#1D1C16] hover:bg-[#EAE2D6] dark:text-[#F3EFEA]'
                )}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setRequestedPage((p) => Math.min(totalPages, p + 1))
                }
                className={cn(
                  'rounded-[8px] bg-[#F3EDE4] px-3 py-1.5 font-sans text-[12px] font-semibold transition-colors dark:bg-[#262422]',
                  currentPage === totalPages
                    ? 'cursor-not-allowed text-[#424844] opacity-60 dark:text-[#B4B0A7]'
                    : 'text-[#1D1C16] hover:bg-[#EAE2D6] dark:text-[#F3EFEA]'
                )}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        <aside className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 rounded-[12px] bg-white p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715]">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-brand text-[21px] font-semibold leading-7 text-[#07241A] dark:text-[#F3EFEA]">
                  Deliberation Queue
                </h2>
                <p className="font-sans text-[13px] text-[#424844] dark:text-[#B4B0A7]">
                  Reader marginalia &amp; critiques
                </p>
              </div>
              <span className="rounded-full bg-[#FDC39A] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#794E2E]">
                Reviewing {Math.min(queueLimit, queueItems.length)} of{' '}
                {queueItems.length}
              </span>
            </div>

            {queueItems.length === 0 ? (
              <p className="rounded-[12px] bg-[#F8F3EA] p-4 font-sans text-[13px] text-[#424844] dark:bg-[#1E1C19] dark:text-[#B4B0A7]">
                All reader deliberations have been reviewed.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {queueItems.slice(0, queueLimit).map((item) => {
                  const initials = item.author
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase() ?? '')
                    .join('');

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-2 rounded-[12px] bg-[#F8F3EA] p-4 dark:bg-[#1E1C19]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1E3A2F] font-mono text-[10px] font-semibold text-[#86A496]">
                            {initials || 'MR'}
                          </span>
                          <div className="flex flex-col">
                            <span className="font-sans text-[12px] font-semibold text-[#1D1C16] dark:text-[#F3EFEA]">
                              {item.author}
                            </span>
                            <span className="font-mono text-[11px] capitalize text-[#424844] dark:text-[#B4B0A7]">
                              {item.role}
                            </span>
                          </div>
                        </div>
                        <span className="font-mono text-[11px] text-[#424844] dark:text-[#B4B0A7]">
                          {formatShortDate(item.createdAt)}
                        </span>
                      </div>

                      <p className="rounded-[8px] bg-white/70 p-2 font-sans text-[13px] italic text-[#1D1C16] dark:bg-[#262422] dark:text-[#F3EFEA]">
                        &ldquo;{item.body}&rdquo;
                      </p>

                      <Link
                        to={`/posts/${item.postId}`}
                        className="truncate font-mono text-[11px] font-medium text-[#805533] hover:underline dark:text-[#D9A94E]"
                      >
                        re: {item.postTitle}
                      </Link>

                      <div className="flex items-center gap-1 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setApprovedCommentIds((prev) => [...prev, item.id])
                          }
                          className="flex-1 rounded-[8px] bg-[#07241A] px-2.5 py-1.5 font-sans text-[11px] font-medium text-white transition-opacity hover:opacity-90 dark:bg-[#AECEBE] dark:text-[#121110]"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void handleFlagComment(item.id);
                          }}
                          className="rounded-[8px] bg-[#F3EDE4] px-2.5 py-1.5 font-sans text-[11px] font-medium text-[#1D1C16] transition-colors hover:bg-[#EAE2D6] dark:bg-[#262422] dark:text-[#F3EFEA]"
                        >
                          Flag
                        </button>
                        <Link
                          to={`/posts/${item.postId}#post-comments`}
                          className="rounded-[8px] bg-[#F3EDE4] px-2.5 py-1.5 font-sans text-[11px] font-medium text-[#1D1C16] transition-colors hover:bg-[#EAE2D6] dark:bg-[#262422] dark:text-[#F3EFEA]"
                        >
                          Reply
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {queueItems.length > queueLimit ? (
              <button
                type="button"
                onClick={() => setQueueLimit((n) => n + 10)}
                className="w-fit font-sans text-[12px] font-semibold text-[#07241A] hover:underline dark:text-[#AECEBE]"
              >
                Load next 10 deliberations →
              </button>
            ) : null}
          </div>

          <div className="flex flex-col gap-4 rounded-[12px] bg-white p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-brand text-[21px] font-semibold leading-7 text-[#07241A] dark:text-[#F3EFEA]">
                Taxonomy Lexicon
              </h2>
              <span className="font-mono text-[11px] text-[#424844] dark:text-[#B4B0A7]">
                {displayCategories.length} Cats • {displayTags.length} Tags
              </span>
            </div>

            <div className="flex flex-wrap gap-[6px]">
              {displayTags.slice(0, 12).map((tag) => (
                <Link
                  key={tag.id}
                  to={`/tags/${tag.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F3EA] px-3 py-1 transition-colors hover:bg-[#F3EDE4] dark:bg-[#1E1C19] dark:hover:bg-[#262422]"
                >
                  <span className="font-sans text-[11px] font-medium text-[#1D1C16] dark:text-[#F3EFEA]">
                    {tag.name}
                  </span>
                  <span className="font-mono text-[11px] text-[#424844] dark:text-[#B4B0A7]">
                    {tag.count}
                  </span>
                </Link>
              ))}

              <button
                type="button"
                onClick={() => setAddingTag((open) => !open)}
                className="inline-flex items-center rounded-full bg-[#F3EDE4] px-3 py-1 font-sans text-[11px] font-medium text-[#07241A] transition-colors hover:bg-[#EAE2D6] dark:bg-[#262422] dark:text-[#AECEBE]"
              >
                + Add Tag
              </button>
            </div>

            {addingTag ? (
              <form
                onSubmit={(event) => {
                  void handleCreateTagSubmit(event);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={newTagName}
                  onChange={(event) => setNewTagName(event.target.value)}
                  placeholder="New tag name..."
                  className="h-8 flex-1 rounded-[8px] border-0 bg-[#F8F3EA] px-3 font-sans text-[12px] text-[#1D1C16] placeholder:text-[#424844] focus:outline-none dark:bg-[#1E1C19] dark:text-[#F3EFEA]"
                />
                <button
                  type="submit"
                  className="h-8 rounded-[8px] bg-[#07241A] px-3 font-sans text-[11px] font-semibold text-white dark:bg-[#AECEBE] dark:text-[#121110]"
                >
                  Save
                </button>
              </form>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 rounded-[12px] bg-white p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] dark:border dark:border-white/[0.06] dark:bg-[#181715]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-brand text-[21px] font-semibold leading-7 text-[#07241A] dark:text-[#F3EFEA]">
                Margin Scratchpad
              </h2>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#424844] dark:text-[#B4B0A7]">
                <span className="h-2 w-2 rounded-full bg-[#805533] dark:bg-[#D9A94E]" />
                Auto-Sync
              </span>
            </div>

            <p className="font-sans text-[13px] leading-5 text-[#424844] dark:text-[#B4B0A7]">
              Ephemera, passing reflections, or research citations to weave into
              pending manuscripts.
            </p>

            <textarea
              value={scratchpad}
              onChange={(event) => {
                setScratchpad(event.target.value);
                if (scratchpadStatus !== 'Ready') {
                  setScratchpadStatus('Ready');
                }
              }}
              placeholder="Jot margin observation or bibliographic reference..."
              aria-label="Margin Scratchpad"
              className="min-h-[76px] w-full resize-y rounded-[8px] border-0 bg-[#F8F3EA] px-3 py-2 font-sans text-[13px] text-[#1D1C16] placeholder:text-[#424844] focus:outline-none focus:ring-2 focus:ring-[#07241A]/20 dark:bg-[#1E1C19] dark:text-[#F3EFEA] dark:placeholder:text-[#B4B0A7]"
            />

            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-[#424844] dark:text-[#B4B0A7]">
                {scratchpadStatus}
              </span>
              <button
                type="button"
                onClick={handleSaveScratchpad}
                className="rounded-[8px] bg-[#07241A] px-3 py-1.5 font-sans text-[12px] font-semibold text-white transition-opacity hover:opacity-90 dark:bg-[#AECEBE] dark:text-[#121110]"
              >
                Save Note
              </button>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
