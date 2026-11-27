import { Heart, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

import { CoverMedia } from '@/components/cover-media';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface PostListItem {
  id: number;
  title: string;
  excerpt: string;
  author: string;
  category: string;
  readTime: string;
  tags: string[];
  featuredImageUrl?: string | null;
  commentCount?: number;
  likeCount?: number;
}

interface PostListCardProps {
  post: PostListItem;
  className?: string;
}

export function PostListCard({ post, className }: PostListCardProps) {
  const likeCount = post.likeCount ?? 0;
  const commentCount = post.commentCount ?? 0;

  return (
    <Link
      to={`/posts/${post.id}`}
      className="group block rounded-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Card
        className={cn(
          'h-full overflow-hidden border-border bg-card shadow-soft transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-muted-foreground/40 group-hover:shadow-lift',
          className
        )}
      >
        <div className="aspect-[16/9] w-full overflow-hidden bg-muted/40">
          {post.featuredImageUrl ? (
            <CoverMedia
              src={post.featuredImageUrl}
              alt=""
              variant="card"
              className="transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-end bg-gradient-to-br from-primary/20 via-muted/30 to-background p-5">
              <Badge
                variant="outline"
                className="bg-background/70 backdrop-blur-sm"
              >
                {post.category}
              </Badge>
            </div>
          )}
        </div>

        <CardHeader>
          {post.featuredImageUrl ? (
            <Badge variant="outline" className="w-fit">
              {post.category}
            </Badge>
          ) : null}
          <CardTitle className="text-2xl leading-tight transition-colors group-hover:text-primary">
            {post.title}
          </CardTitle>
          <CardDescription>{post.excerpt}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.08em]">
            <p>
              {post.author} · {post.readTime}
            </p>
            <div className="inline-flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5" title="Likes">
                <Heart className="h-3.5 w-3.5" aria-hidden />
                <span>{likeCount}</span>
                <span className="sr-only">likes</span>
              </span>
              <span
                className="inline-flex items-center gap-1.5"
                title="Comments"
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden />
                <span>{commentCount}</span>
                <span className="sr-only">comments</span>
              </span>
            </div>
          </div>
          {post.tags.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="soft">
                  {tag}
                </Badge>
              ))}
            </div>
          ) : (
            <p>No tags</p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
