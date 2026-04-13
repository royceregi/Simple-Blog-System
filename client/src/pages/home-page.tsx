import {
  ArrowRight,
  BookOpen,
  FolderTree,
  LayoutDashboard,
  Sparkles,
  Tag,
} from "lucide-react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useBlogFeed } from "@/hooks/use-blog-queries";

const heroBullets = [
  "Public reading layout",
  "Category and tag archives",
  "Search and filter UI",
  "Comment display and submission",
];

export function HomePage() {
  const { data, isLoading } = useBlogFeed();
  const featuredPosts = data?.posts ?? [];
  const categories = data?.categories ?? [];
  const tags = data?.tags ?? [];

  return (
    <div className="space-y-8 lg:space-y-10">
      <section className="grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
        <Card className="overflow-hidden border-border/70 bg-card/90 shadow-soft">
          <CardHeader className="space-y-5 p-8 md:p-10">
            <Badge
              variant="soft"
              className="w-fit gap-2 px-4 py-1.5 uppercase tracking-[0.22em]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Phase 3 public experience
            </Badge>
            <div className="space-y-4">
              <CardTitle className="max-w-3xl text-4xl leading-tight md:text-6xl">
                A reader-first blog experience with archives, search, and
                comments.
              </CardTitle>
              <CardDescription className="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                The public interface now pulls from the Laravel API, shows
                loading and empty states, and keeps the reader flow separate
                from the dashboard.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg">
                <Link to="/posts">
                  Browse posts
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/search">
                  <BookOpen className="h-4 w-4" />
                  Search content
                </Link>
              </Button>
            </div>
          </CardHeader>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <LayoutDashboard className="h-5 w-5 text-primary" />
              Public experience scope
            </CardTitle>
            <CardDescription>
              These reader-focused screens are the foundation for the content
              experience.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {heroBullets.map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                {item}
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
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
              <CardContent className="flex items-center justify-between gap-4">
                <Skeleton className="h-4 w-16 rounded-full" />
                <Skeleton className="h-9 w-24 rounded-full" />
              </CardContent>
            </Card>
          ))
        ) : featuredPosts.length === 0 ? (
          <Card className="border-border/70 bg-card/90 shadow-soft md:col-span-3">
            <CardHeader>
              <CardTitle className="text-2xl">No posts published yet</CardTitle>
              <CardDescription>
                Add a post in the admin area to populate the public feed.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          featuredPosts.map((post) => (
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
              <CardContent className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
                <span>{post.readTime}</span>
                <Button asChild variant="ghost" size="sm">
                  <Link to={`/posts/${post.id}`}>
                    Read more
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_.9fr]">
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Categories</CardTitle>
            <CardDescription>Browse the archive by topic.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {categories.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No categories yet.
              </p>
            ) : (
              categories.map((category) => (
                <Button key={category.id} asChild variant="outline" size="sm">
                  <Link to={`/categories/${category.id}`}>
                    <FolderTree className="h-4 w-4" />
                    {category.name}
                    <Badge variant="soft" className="ml-1">
                      {category.postCount}
                    </Badge>
                  </Link>
                </Button>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Tag className="h-5 w-5 text-primary" />
              Popular tags
            </CardTitle>
            <CardDescription>
              Find related stories and narrow a search.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {tags.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tags yet.</p>
            ) : (
              tags.map((tag) => (
                <Button key={tag.id} asChild variant="soft" size="sm">
                  <Link to={`/tags/${tag.id}`}>
                    {tag.name}
                    <Badge variant="secondary" className="ml-1">
                      {tag.postCount}
                    </Badge>
                  </Link>
                </Button>
              ))
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
