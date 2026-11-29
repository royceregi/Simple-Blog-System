import { CheckCircle2, Mail, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';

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
import { Textarea } from '@/components/ui/textarea';
import { blogApi } from '@/services/blog-api';
import { getApiErrorMessage } from '@/services/http';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSubmittedMessage(null);
    setIsSubmitting(true);

    try {
      const response = await blogApi.submitContact({
        name,
        email,
        subject,
        message,
      });
      setSubmittedMessage(response.message);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Unable to send message.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <div className="space-y-3">
        <Badge variant="soft" className="w-fit gap-1.5">
          <Mail className="h-3.5 w-3.5" />
          Contact us
        </Badge>
        <h1 className="font-display text-4xl leading-tight text-[#07241A] dark:text-[#F3EFEA]">
          Get in touch with the Loreva team.
        </h1>
        <p className="text-base text-muted-foreground">
          Have a question, feedback, or editorial inquiry? Send us a message
          below.
        </p>
      </div>

      <Card className="border-border/80 bg-card shadow-soft">
        <CardHeader>
          <CardTitle className="text-2xl">Send a message</CardTitle>
          <CardDescription>
            We store your inquiry securely and review it as soon as possible.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            {errorMessage ? (
              <div className="rounded-[12px] border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {errorMessage}
              </div>
            ) : null}
            {submittedMessage ? (
              <div className="flex items-center gap-2 rounded-[12px] border border-primary/30 bg-accent/60 px-4 py-3 text-sm text-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <span>{submittedMessage}</span>
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="contact-name">
                  Name
                </label>
                <Input
                  id="contact-name"
                  required
                  placeholder="Your name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="contact-email">
                  Email
                </label>
                <Input
                  id="contact-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="contact-subject">
                Subject
              </label>
              <Input
                id="contact-subject"
                required
                placeholder="How can we help?"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="contact-message">
                Message
              </label>
              <Textarea
                id="contact-message"
                required
                minLength={10}
                placeholder="Write your message..."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
              />
            </div>

            <Button type="submit" disabled={isSubmitting}>
              <Send className="h-4 w-4" />
              {isSubmitting ? 'Sending...' : 'Send message'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
