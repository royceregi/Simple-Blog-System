import { ArrowRight, Filter, Search, Table2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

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

interface AdminSectionPageProps {
  title: string;
  description: string;
  entityLabel: string;
  primaryActionLabel: string;
  primaryActionHref: string;
  rows: Array<{
    name: string;
    detail: string;
    status: string;
    metric?: string;
  }>;
}

export function AdminSectionPage({
  title,
  description,
  entityLabel,
  primaryActionLabel,
  primaryActionHref,
  rows,
}: AdminSectionPageProps) {
  const [query, setQuery] = useState('');

  const visibleRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return rows.filter((row) => {
      if (normalizedQuery.length === 0) {
        return true;
      }

      return `${row.name} ${row.detail} ${row.status} ${row.metric ?? ''}`
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [query, rows]);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <Card className="overflow-hidden border-border/70 bg-card/90 shadow-soft">
          <CardHeader className="space-y-5 p-8 md:p-10">
            <Badge
              variant="soft"
              className="w-fit gap-2 px-4 py-1.5 uppercase tracking-[0.22em]"
            >
              <Table2 className="h-3.5 w-3.5" />
              {entityLabel} management
            </Badge>
            <div className="space-y-4">
              <CardTitle className="max-w-3xl text-4xl leading-tight md:text-5xl">
                {title}
              </CardTitle>
              <CardDescription className="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                {description}
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg">
                <Link to={primaryActionHref}>{primaryActionLabel}</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/dashboard">
                  Back to overview
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Workspace summary</CardTitle>
            <CardDescription>
              These sections are ready for list views, search, and CRUD actions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-3 rounded-[12px] border border-border bg-muted/40 px-4 py-3">
              <Filter className="h-4 w-4 text-primary" />
              Search and filter controls are built into the shell.
            </div>
            <div className="flex items-center gap-3 rounded-[12px] border border-border bg-muted/40 px-4 py-3">
              <Table2 className="h-4 w-4 text-primary" />
              Table-style rows are ready for API data.
            </div>
          </CardContent>
        </Card>
      </section>

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Search className="h-5 w-5 text-primary" />
            Search and browse
          </CardTitle>
          <CardDescription>
            The section supports searching across names, status labels, and
            supporting details.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-2xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-11"
              placeholder={`Search ${entityLabel.toLowerCase()}...`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="overflow-x-auto rounded-[12px] border border-border bg-background">
            <table className="min-w-full divide-y divide-border text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Details</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Metric</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visibleRows.map((row) => (
                  <tr
                    key={row.name}
                    className="align-top transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-4 font-medium text-foreground">
                      {row.name}
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {row.detail}
                    </td>
                    <td className="px-4 py-4">
                      <Badge
                        variant={
                          row.status === 'Active'
                            ? 'success'
                            : row.status === 'Pinned' ||
                                row.status === 'Resolved'
                              ? 'soft'
                              : row.status === 'Flagged'
                                ? 'warning'
                                : 'secondary'
                        }
                      >
                        {row.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {row.metric ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {visibleRows.length === 0 ? (
            <div className="rounded-[12px] border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
              No {entityLabel.toLowerCase()} match the current search.
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="text-2xl">Action surface</CardTitle>
          <CardDescription>
            These rows already indicate where edit, review, or moderation
            actions can land.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {visibleRows.map((row) => (
            <div
              key={row.name}
              className="flex flex-col gap-3 rounded-[12px] border border-border bg-muted/40 px-4 py-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="font-medium text-foreground">{row.name}</p>
                <p className="text-sm text-muted-foreground">{row.detail}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    row.status === 'Active'
                      ? 'success'
                      : row.status === 'Pinned' || row.status === 'Resolved'
                        ? 'soft'
                        : row.status === 'Flagged'
                          ? 'warning'
                          : 'secondary'
                  }
                >
                  {row.status}
                </Badge>
                <Button variant="outline" size="sm">
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
