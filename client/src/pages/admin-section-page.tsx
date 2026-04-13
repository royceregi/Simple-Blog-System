import { ArrowRight, Table2 } from "lucide-react";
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

interface AdminSectionPageProps {
  title: string;
  description: string;
  entityLabel: string;
}

const rows = [
  {
    name: "Editorial starter",
    status: "Active",
    detail: "Updated 2 hours ago",
  },
  {
    name: "Backend sync plan",
    status: "Draft",
    detail: "Waiting on API wiring",
  },
  {
    name: "Design system notes",
    status: "Pinned",
    detail: "Shared with the team",
  },
];

export function AdminSectionPage({
  title,
  description,
  entityLabel,
}: AdminSectionPageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <Badge variant="soft" className="w-fit">
            {entityLabel} management
          </Badge>
          <h2 className="font-display text-4xl leading-tight md:text-5xl">
            {title}
          </h2>
          <p className="max-w-2xl text-base leading-7 text-muted-foreground">
            {description}
          </p>
        </div>
        <Button asChild>
          <Link to="/admin">
            Back to overview
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Table2 className="h-5 w-5 text-primary" />
            Table-ready layout
          </CardTitle>
          <CardDescription>
            The next phase can swap this placeholder for a shadcn table with
            filters, pagination, and row actions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {rows.map((row) => (
            <div
              key={row.name}
              className="flex flex-col gap-2 rounded-3xl border border-border bg-muted/40 px-4 py-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="font-medium text-foreground">{row.name}</p>
                <p className="text-sm text-muted-foreground">{row.detail}</p>
              </div>
              <Badge
                variant={
                  row.status === "Active"
                    ? "success"
                    : row.status === "Pinned"
                      ? "soft"
                      : "secondary"
                }
              >
                {row.status}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
