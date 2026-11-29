import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';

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
import { useAuth } from '@/hooks/use-auth';
import { getApiErrorMessage } from '@/services/http';

const loginSchema = z.object({
  login: z.string().min(1, 'Email or username is required.'),
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function safeNextPath(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return '/dashboard';
  }

  return value;
}

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, isSubmitting } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const nextPath = safeNextPath(searchParams.get('next'));

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      login: '',
      password: '',
      rememberMe: true,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setErrorMessage(null);

    try {
      await login({ login: values.login, password: values.password });
      navigate(nextPath);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Unable to sign in.'));
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-10rem)] max-w-5xl items-center gap-6 lg:grid-cols-[.95fr_1.05fr]">
      <div className="space-y-4">
        <Badge variant="soft" className="w-fit">
          Welcome back
        </Badge>
        <h1 className="font-display text-4xl leading-tight md:text-5xl">
          Sign in to Loreva.
        </h1>
        <p className="max-w-xl text-base leading-7 text-muted-foreground">
          Use your account to write, publish, and preserve articles on topics
          you care about.
        </p>
        <Button asChild variant="outline">
          <Link to="/register">
            Create an account
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <Card className="border-border/70 bg-card/90 shadow-soft backdrop-blur-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Sign in</CardTitle>
          <CardDescription>
            Enter the email and password for your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            {errorMessage ? (
              <div className="rounded-[12px] border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {errorMessage}
              </div>
            ) : null}

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="login">
                Email or username
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="login"
                  className="pl-11"
                  placeholder="admin@example.com or username"
                  type="text"
                  autoComplete="username"
                  {...register('login')}
                />
              </div>
              {errors.login ? (
                <p className="text-sm text-destructive">
                  {errors.login.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm font-medium" htmlFor="password">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  className="pl-11"
                  placeholder="••••••••"
                  type="password"
                  autoComplete="current-password"
                  {...register('password')}
                />
              </div>
              {errors.password ? (
                <p className="text-sm text-destructive">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border accent-primary"
                {...register('rememberMe')}
              />
              <span>Remember me on this device</span>
            </label>

            <Button className="w-full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
