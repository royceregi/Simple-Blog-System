import { ArrowRight, Lock, Mail } from "lucide-react";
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

export function LoginPage() {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-10rem)] max-w-5xl items-center gap-6 lg:grid-cols-[.95fr_1.05fr]">
      <div className="space-y-4">
        <Badge variant="soft" className="w-fit">
          Authentication placeholder
        </Badge>
        <h1 className="font-display text-4xl leading-tight md:text-5xl">
          Admin access will plug into this route later.
        </h1>
        <p className="max-w-xl text-base leading-7 text-muted-foreground">
          The route exists now so the shell can support protected flows without
          changing the navigation structure later.
        </p>
        <Button asChild variant="outline">
          <Link to="/admin">
            Go to dashboard shell
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <Card className="border-border/70 bg-card/90 shadow-soft">
        <CardHeader>
          <CardTitle className="text-2xl">Sign in</CardTitle>
          <CardDescription>
            A real authentication flow can be added without reworking the page
            layout.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-11"
                placeholder="admin@example.com"
                type="email"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-11" placeholder="••••••••" type="password" />
            </div>
          </div>
          <Button className="w-full">Sign in</Button>
        </CardContent>
      </Card>
    </div>
  );
}
