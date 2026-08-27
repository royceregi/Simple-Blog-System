import {
  ArrowRight,
  BookOpen,
  FolderTree,
  LayoutDashboard,
  PenLine,
  Sparkles,
  Tag,
  UserRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';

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
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';
import { useBlogFeed } from '@/hooks/use-blog-queries';

export function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const { data, isLoading, isError } = useBlogFeed();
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
              {isAuthenticated ? 'Your library' : 'Where knowledge lives'}
            </Badge>
            <div className="space-y-4">
              <CardTitle className="max-w-3xl text-4xl leading-tight md:text-6xl">
                {isAuthenticated
                  ? `Welcome back${user?.name ? `, ${user.name}` : ''}.`
                  : 'Loreva — Where knowledge lives.'}
              </CardTitle>
              <CardDescription className="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                {isAuthenticated
                  ? 'Discover published articles, manage your profile, or open the workspace to write and preserve knowledge.'
                  : 'Loreva is a modern knowledge-sharing platform where people can discover, write, publish, and preserve articles on topics they care about.'}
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
            <CardTitle className="text-xl">
              {isAuthenticated ? 'Keep writing' : 'Start publishing'}
            </CardTitle>
            <CardDescription>
              {isAuthenticated
                ? 'Open the workspace to draft and publish, or update your profile details.'
                : 'Sign in to write, publish, and preserve articles for anyone to discover.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {isAuthenticated ? (
              <>
                <Button asChild variant="soft">
                  <Link to="/dashboard/posts/new">
                    <PenLine className="h-4 w-4" />
                    Write a post
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/dashboard">
                    <LayoutDashboard className="h-4 w-4" />
                    Open dashboard
                  </Link>
                </Button>
                <Button asChild variant="ghost">
                  <Link to="/profile">
                    <UserRound className="h-4 w-4" />
                    View profile
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="soft">
                  <Link to="/register">Create a free account</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/login">Sign in to write</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Card
              key={index}
              className="overflow-hidden border-border/70 bg-card/90 shadow-soft"
            >
              <Skeleton className="aspect-[16/9] w-full rounded-none" />
              <CardHeader className="space-y-3">
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-8 w-4/5 rounded-2xl" />
                <Skeleton className="h-16 w-full rounded-2xl" />
              </CardHeader>
            </Card>
          ))
        ) : isError ? (
          <Card className="border-border/70 bg-card/90 shadow-soft md:col-span-3">
            <CardHeader>
              <CardTitle className="text-2xl">Unable to load stories</CardTitle>
              <CardDescription>
                Check that the API server is running, then refresh this page.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : featuredPosts.length === 0 ? (
          <Card className="border-border/70 bg-card/90 shadow-soft md:col-span-3">
            <CardHeader>
              <CardTitle className="text-2xl">No posts published yet</CardTitle>
              <CardDescription>
                Published stories will appear here automatically.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          featuredPosts.map((post) => (
            <PostListCard key={post.id} post={post} />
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
            {isLoading ? (
              <>
                <Skeleton className="h-9 w-28 rounded-full" />
                <Skeleton className="h-9 w-32 rounded-full" />
              </>
            ) : categories.length === 0 ? (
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
            {isLoading ? (
              <>
                <Skeleton className="h-9 w-24 rounded-full" />
                <Skeleton className="h-9 w-20 rounded-full" />
              </>
            ) : tags.length === 0 ? (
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
