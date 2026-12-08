import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface NewsletterSignupProps {
  position?: 'footer' | 'inline' | 'modal';
  onSuccess?: () => void;
}

export function NewsletterSignup({ position = 'inline', onSuccess }: NewsletterSignupProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateEmail(email)) {
      setStatus('error');
      setErrorMessage('Please enter a valid email address');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    try {
      // In a real implementation, this would call your backend API
      // For now, we'll simulate an API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Store in localStorage for demo purposes
      const subscriptions = JSON.parse(localStorage.getItem('newsletter-subscriptions') || '[]');
      if (!subscriptions.includes(email)) {
        subscriptions.push({ email, subscribedAt: new Date().toISOString() });
        localStorage.setItem('newsletter-subscriptions', JSON.stringify(subscriptions));
      }
      
      setStatus('success');
      setEmail('');
      onSuccess?.();
    } catch (error) {
      setStatus('error');
      setErrorMessage('Failed to subscribe. Please try again.');
    }
  };

  const containerStyles = {
    footer: 'w-full max-w-md mx-auto',
    inline: 'w-full max-w-md',
    modal: 'w-full max-w-md',
  };

  const cardStyles = {
    footer: 'bg-muted/50 border border-border',
    inline: 'bg-card border border-border',
    modal: 'bg-card border border-border shadow-xl',
  };

  return (
    <form onSubmit={handleSubmit} className={cn('flex flex-col gap-4', containerStyles[position])}>
      <div className={cn('rounded-xl border p-6', cardStyles[position])}>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Stay Updated</h3>
            <p className="text-sm text-muted-foreground">Get the latest tech digest delivered to your inbox</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="relative">
            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              disabled={status === 'loading' || status === 'success'}
              autoComplete="email"
              autoFocus
            />
          </div>

          <button
            type="submit"
            disabled={status === 'loading' || status === 'success' || !email}
            className={cn(
              'w-full rounded-lg px-4 py-3 text-sm font-medium transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-primary/20',
              status === 'loading' || status === 'success' || !email
                ? 'bg-primary/50 text-primary-foreground/50 cursor-not-allowed'
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
            )}
          >
            {status === 'loading' && (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Subscribing...
              </>
            )}
            {status === 'success' && (
              <>
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Subscribed!
              </>
            )}
            {status !== 'loading' && status !== 'success' && (
              <>Subscribe</>
            )}
          </button>

          {status === 'error' && (
            <div className="flex items-center gap-2 text-sm text-destructive" role="alert">
              <svg className="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{errorMessage}</span>
            </div>
          )}

          {status === 'success' && (
            <p className="text-xs text-muted-foreground text-center">
              Check your inbox for a confirmation. We respect your privacy.
            </p>
          )}
        </div>
      </div>
    </form>
  );
}