import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { PostListCard } from '@/components/post-list-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { usePosts } from '@/hooks/use-blog-queries';

export function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(queryParam);
  const [lastQueryParam, setLastQueryParam] = useState(queryParam);
  const { data: posts = [], isLoading, isError } = usePosts();

  if (queryParam !== lastQueryParam) {
    setLastQueryParam(queryParam);
    setQuery(queryParam);
  }

  const categoryFilters = useMemo(() => {
    return ['All', ...new Set(posts.map((post) => post.category))].sort();
  }, [posts]);

  const [activeCategory, setActiveCategory] = useState('All');

  const results = useMemo(() => {
    const normalizedQuery = query.toLowerCase().trim();

    return posts.filter((post) => {
      const matchesCategory =
        activeCategory === 'All' || post.category === activeCategory;

      if (!normalizedQuery) {
        return matchesCategory;
      }

      const haystack =
        `${post.title} ${post.excerpt} ${post.category} ${post.author} ${post.tags.join(' ')}`.toLowerCase();

      return matchesCategory && haystack.includes(normalizedQuery);
    });
  }, [activeCategory, posts, query]);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Badge variant="soft" className="w-fit">
          Search
        </Badge>
        <h1 className="font-display text-4xl leading-tight md:text-5xl">
          Search across articles, tags, and authors.
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted-foreground">
          Search published stories instantly — no account needed.
        </p>
      </div>

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardContent className="space-y-4 p-6">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="w-full pl-11"
              placeholder="Search Loreva"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {categoryFilters.map((filter) => (
              <Button
                key={filter}
                variant={filter === activeCategory ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveCategory(filter)}
              >
                {filter}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Card
              key={index}
              className="overflow-hidden border-border/70 bg-card/90 shadow-soft"
            >
              <Skeleton className="aspect-[16/9] w-full rounded-none" />
              <CardHeader className="space-y-3">
                <Skeleton className="h-8 w-4/5 rounded-[12px]" />
                <Skeleton className="h-16 w-full rounded-[12px]" />
              </CardHeader>
            </Card>
          ))
        ) : isError ? (
          <Card className="border-border/70 bg-card/90 shadow-soft md:col-span-2 xl:col-span-3">
            <CardHeader>
              <CardTitle className="text-2xl">Search unavailable</CardTitle>
              <CardDescription>
                Published posts could not be loaded from the API.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : results.length === 0 ? (
          <Card className="border-border/70 bg-card/90 shadow-soft md:col-span-2 xl:col-span-3">
            <CardHeader>
              <CardTitle className="text-2xl">No results found</CardTitle>
              <CardDescription>
                Try another keyword or clear the search input.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          results.map((item) => <PostListCard key={item.id} post={item} />)
        )}
      </section>
    </div>
  );
}
