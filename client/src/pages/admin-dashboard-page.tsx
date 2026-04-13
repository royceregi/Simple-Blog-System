import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock3,
  Files,
  MessageSquareWarning,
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

const metrics = [
  {
    label: "Published posts",
    value: "24",
    detail: "4 scheduled drafts waiting",
  },
  { label: "Open comments", value: "12", detail: "3 flagged for review" },
  { label: "Categories", value: "8", detail: "2 newly created this week" },
  { label: "Likes tracked", value: "1.2k", detail: "Updated every 15 minutes" },
];

const tasks = [
  "Publish the first editorial post",
  "Review flagged comments",
  "Prepare the categories management screen",
];

export function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <Badge variant="soft" className="w-fit">
            Dashboard overview
          </Badge>
          <h2 className="font-display text-4xl leading-tight md:text-5xl">
            A calm control room for the blog system.
          </h2>
          <p className="max-w-2xl text-base leading-7 text-muted-foreground">
            This screen sets the admin pattern: metrics, recent activity, and
            clear entry points into content management.
          </p>
        </div>
        <Button asChild>
          <Link to="/admin/posts">
            Open posts manager
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card
            key={metric.label}
            className="border-border/70 bg-card/90 shadow-soft"
          >
            <CardHeader>
              <CardDescription>{metric.label}</CardDescription>
              <CardTitle className="text-4xl">{metric.value}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {metric.detail}
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Files className="h-5 w-5 text-primary" />
              Recent work queue
            </CardTitle>
            <CardDescription>
              Content tasks are grouped here before real data replaces them.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {tasks.map((task) => (
              <div
                key={task}
                className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3"
              >
                <CheckCircle2 className="h-4 w-4 text-primary" />
                {task}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <BarChart3 className="h-5 w-5 text-primary" />
              Operational notes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p className="inline-flex items-center gap-2">
              <Clock3 className="h-4 w-4" />
              Freshness: query hooks in phase 5
            </p>
            <p className="inline-flex items-center gap-2">
              <MessageSquareWarning className="h-4 w-4" />
              Moderation tools in phase 4
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
