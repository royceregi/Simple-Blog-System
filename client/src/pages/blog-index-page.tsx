import { Filter, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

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
import { Skeleton } from "@/components/ui/skeleton";
import { usePosts } from "@/hooks/use-blog-queries";

const filters = [
  "All posts",
  "Design",
  "Development",
  "Architecture",
  "Laravel",
];

export function BlogIndexPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All posts");
  const [currentPage, setCurrentPage] = useState(1);
  const { data: posts = [], isLoading } = usePosts();
  const postsPerPage = 3;

  const visiblePosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch =
        searchTerm.trim().length === 0 ||
        `${post.title} ${post.excerpt} ${post.category} ${post.author} ${post.tags.join(" ")}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesFilter =
        activeFilter === "All posts" || post.category === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [activeFilter, posts, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(visiblePosts.length / postsPerPage));
  const paginatedPosts = visiblePosts.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage,
  );

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Badge variant="soft" className="w-fit">
          <Filter className="h-3.5 w-3.5" />
          Blog listing
        </Badge>
        <h1 className="font-display text-4xl leading-tight md:text-5xl">
          Browse the latest writing and updates.
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted-foreground">
          Filters, search, and pagination will grow here around the Laravel post
          index.
        </p>
      </div>

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-lg">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-11"
              placeholder="Search posts, authors, or tags"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <Button
                key={filter}
                variant={filter === activeFilter ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-4 lg:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Card
              key={index}
              className="border-border/70 bg-card/90 shadow-soft"
            >
              <CardHeader className="space-y-3">
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-8 w-4/5 rounded-2xl" />
                <Skeleton className="h-16 w-full rounded-2xl" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-32 rounded-full" />
              </CardContent>
            </Card>
          ))
        ) : visiblePosts.length === 0 ? (
          <Card className="border-border/70 bg-card/90 shadow-soft lg:col-span-3">
            <CardHeader>
              <CardTitle className="text-2xl">No posts found</CardTitle>
              <CardDescription>
                Try a different search term or switch to another filter.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          paginatedPosts.map((post) => (
            <Card
              key={post.id}
              className="border-border/70 bg-card/90 shadow-soft"
            >
              <CardHeader>
                <Badge variant="outline" className="w-fit">
                  {post.category}
                </Badge>
                <CardTitle className="text-2xl leading-tight">
                  {post.title}
                </CardTitle>
                <CardDescription>{post.excerpt}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>
                  {post.author} · {post.readTime} ·{" "}
                  {post.tags.join(", ") || "No tags"}
                </p>
                <Button asChild variant="ghost" size="sm">
                  <Link to={`/posts/${post.id}`}>Open post</Link>
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </section>

      {visiblePosts.length > 0 ? (
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {(currentPage - 1) * postsPerPage + 1} to{" "}
              {Math.min(currentPage * postsPerPage, visiblePosts.length)} of{" "}
              {visiblePosts.length} posts
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              >
                Previous
              </Button>
              <Badge variant="soft">
                Page {currentPage} of {totalPages}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
              >
                Next
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
