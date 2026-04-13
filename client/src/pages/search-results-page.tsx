import { Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { usePosts } from "@/hooks/use-blog-queries";

const searchFilters = [
  "All",
  "Design",
  "Development",
  "Architecture",
  "Laravel",
];

export function SearchResultsPage() {
  const [query, setQuery] = useState("");
  const { data: posts = [] } = usePosts();

  const results = useMemo(() => {
    const normalizedQuery = query.toLowerCase().trim();

    if (!normalizedQuery) {
      return posts.slice(0, 3);
    }

    return posts.filter((post) => {
      const haystack =
        `${post.title} ${post.excerpt} ${post.category} ${post.author} ${post.tags.join(" ")}`.toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [posts, query]);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Badge variant="soft" className="w-fit">
          Search
        </Badge>
        <h1 className="font-display text-4xl leading-tight md:text-5xl">
          Search across posts, tags, and authors.
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted-foreground">
          The live search view is ready for content discovery and will become
          fully connected in the next phase.
        </p>
      </div>

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardContent className="space-y-4 p-6">
          <div className="relative max-w-2xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-11"
              placeholder="Search the blog system"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {searchFilters.map((filter) => (
              <Button key={filter} variant="outline" size="sm">
                {filter}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-4">
        {results.length === 0 ? (
          <Card className="border-border/70 bg-card/90 shadow-soft">
            <CardHeader>
              <CardTitle className="text-2xl">No results found</CardTitle>
              <CardDescription>
                Try another keyword or clear the search input.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          results.map((item) => (
            <Card
              key={item.id}
              className="border-border/70 bg-card/90 shadow-soft"
            >
              <CardHeader>
                <CardTitle className="text-2xl">{item.title}</CardTitle>
                <CardDescription>{item.excerpt}</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {item.author} · {item.category} · {item.readTime}
              </CardContent>
            </Card>
          ))
        )}
      </section>
    </div>
  );
}
