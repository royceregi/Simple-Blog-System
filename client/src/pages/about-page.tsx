import { BookOpen, Compass, PenLine, ShieldCheck } from 'lucide-react';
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

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 py-4">
      <section className="space-y-4">
        <Badge variant="soft" className="w-fit">
          About Loreva
        </Badge>
        <h1 className="font-display text-4xl leading-tight text-[#07241A] sm:text-5xl dark:text-[#F3EFEA]">
          A quiet studio for enduring writing and thoughtful reading.
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
          Loreva is a modern blog management platform built for independent
          authors, researchers, and readers who value clarity, structured
          knowledge, and distraction-free publishing.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: PenLine,
            title: 'Markdown Studio',
            description:
              'Write with live split-pane preview, keyboard shortcuts, local autosave, and automatic reading time estimation.',
          },
          {
            icon: BookOpen,
            title: 'Structured Reading',
            description:
              'Every article includes a clickable Index of Sections, reading progress tracking, and clean editorial typography.',
          },
          {
            icon: ShieldCheck,
            title: 'Author Ownership',
            description:
              'Drafts stay private to their authors, while published stories support comments, likes, bookmarks, and author profiles.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="border-border/80 bg-card shadow-soft">
              <CardHeader className="space-y-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-accent text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <CardTitle className="text-xl">{item.title}</CardTitle>
                <CardDescription className="leading-6">
                  {item.description}
                </CardDescription>
              </CardHeader>
            </Card>
          );
        })}
      </section>

      <Card className="border-border/80 bg-card shadow-soft">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl">Ready to explore or write?</h2>
            <p className="text-sm text-muted-foreground">
              Browse published articles or reach out to our editorial team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link to="/contact">Contact us</Link>
            </Button>
            <Button asChild>
              <Link to="/">
                <Compass className="h-4 w-4" />
                Explore articles
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
