import { ArrowLeft, KeyRound, Lock, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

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
import { authApi } from '@/services/auth-api';
import { getApiErrorMessage } from '@/services/http';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestReset = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setIsSubmitting(true);

    try {
      const response = await authApi.forgotPassword({ email });
      if (response.reset_token) {
        setToken(response.reset_token);
      }
      setInfoMessage(response.message);
      setStep('reset');
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(error, 'Unable to request password reset.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await authApi.resetPassword({
        email,
        token,
        password,
        password_confirmation: confirmation,
      });
      navigate('/login', { replace: true });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Unable to reset password.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-lg items-center">
      <Card className="w-full border-border/70 bg-card/90 shadow-soft">
        <CardHeader className="space-y-3">
          <Badge variant="soft" className="w-fit">
            Account recovery
          </Badge>
          <CardTitle className="text-3xl">
            {step === 'request' ? 'Forgot your password?' : 'Set a new password'}
          </CardTitle>
          <CardDescription>
            {step === 'request'
              ? 'Enter your registered email address to receive a password reset token.'
              : 'Enter the reset token and choose a new password for your account.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {errorMessage ? (
            <div className="rounded-[12px] border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {errorMessage}
            </div>
          ) : null}
          {infoMessage ? (
            <div className="rounded-[12px] border border-primary/30 bg-accent/60 px-4 py-3 text-sm text-foreground">
              {infoMessage}
            </div>
          ) : null}

          {step === 'request' ? (
            <form className="space-y-4" onSubmit={handleRequestReset}>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="reset-email">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="reset-email"
                    type="email"
                    required
                    className="pl-11"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
              </div>
              <Button className="w-full" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Sending...' : 'Request reset token'}
              </Button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleResetPassword}>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="reset-token">
                  Reset token
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="reset-token"
                    required
                    className="pl-11"
                    value={token}
                    onChange={(event) => setToken(event.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="new-password">
                  New password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="new-password"
                    type="password"
                    required
                    minLength={6}
                    className="pl-11"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="confirm-password">
                  Confirm new password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="confirm-password"
                    type="password"
                    required
                    minLength={6}
                    className="pl-11"
                    value={confirmation}
                    onChange={(event) => setConfirmation(event.target.value)}
                  />
                </div>
              </div>
              <Button className="w-full" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Resetting...' : 'Reset password'}
              </Button>
            </form>
          )}

          <Button asChild variant="ghost" className="w-full">
            <Link to="/login">
              <ArrowLeft className="h-4 w-4" />
              Back to sign in
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
