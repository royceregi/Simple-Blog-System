import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface PostListItem {
  id: number;
  title: string;
  excerpt: string;
  author: string;
  category: string;
  readTime: string;
  tags: string[];
}

interface PostListCardProps {
  post: PostListItem;
  className?: string;
}

export function PostListCard({ post, className }: PostListCardProps) {
  return (
    <Link
      to={`/posts/${post.id}`}
      className="group block rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Card
        className={cn(
          "h-full border-border/70 bg-card/90 shadow-soft transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/30 group-hover:shadow-lg",
          className,
        )}
      >
        <CardHeader>
          <Badge variant="outline" className="w-fit">
            {post.category}
          </Badge>
          <CardTitle className="text-2xl leading-tight transition-colors group-hover:text-primary">
            {post.title}
          </CardTitle>
          <CardDescription>{post.excerpt}</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>
            {post.author} · {post.readTime} ·{" "}
            {post.tags.join(", ") || "No tags"}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
