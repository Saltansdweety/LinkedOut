import { FormEvent, useState } from 'react';
import { Eye, EyeOff, Headphones, Lock, Mail, User } from 'lucide-react';
import { UserSession } from '../types';

type AuthMode = 'signin' | 'signup' | 'forgot';

interface LoginPageProps {
  pendingArtistName: string | null;
  onSignIn: (session: UserSession) => void;
  onContinueGuest: () => void;
}

export function LoginPage({
  pendingArtistName,
  onSignIn,
  onContinueGuest,
}: LoginPageProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
    setStatusMessage('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setError('');
      setStatusMessage(
        `Password reset instructions sent to ${trimmedEmail}. Check your inbox to continue.`
      );
      return;
    }

    if (password.length < 4) {
      setError('Enter a password with at least 4 characters.');
      return;
    }

    if (mode === 'signup' && !displayName.trim()) {
      setError('Enter your artist or display name.');
      return;
    }

    setError('');
    const derivedName =
      displayName.trim() ||
      trimmedEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

    onSignIn({
      email: trimmedEmail,
      displayName: derivedName,
      role: 'Independent Artist',
      city: 'Remote',
      signedInAt: new Date().toISOString(),
    });
  };

  return (
    <main className="flex-1 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md flex flex-col gap-6">
        <article className="rounded-md bg-surface-container border border-outline-variant p-8 flex flex-col gap-6">
          <header className="flex flex-col gap-2 text-center">
            <h1 className="font-headline text-headline-lg text-on-surface">
              {mode === 'signin' && 'Sign in to LinkedOut'}
              {mode === 'signup' && 'Create your Studio'}
              {mode === 'forgot' && 'Reset your password'}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              {pendingArtistName && mode !== 'forgot'
                ? `Sign in to send a collaboration request to ${pendingArtistName}.`
                : 'Your next collaboration starts here.'}
            </p>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
            {mode === 'signup' && (
              <label className="flex flex-col gap-2 w-full">
                <span className="font-label text-label-lg text-on-surface">Artist Name</span>
                <div className="relative flex items-center">
                  <User
                    className="w-4 h-4 absolute left-3 text-outline pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your stage or studio name"
                    autoComplete="name"
                    required
                    className="w-full rounded bg-surface-container-low border border-outline-variant text-on-surface placeholder-outline pl-10 pr-4 py-3 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
              </label>
            )}

            {/* Email Field */}
            <label className="flex flex-col gap-2 w-full">
              <span className="font-label text-label-lg text-on-surface">Email Address</span>
              <div className="relative flex items-center">
                <Mail
                  className="w-4 h-4 absolute left-3 text-outline pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="artist@linkedout.music"
                  inputMode="email"
                  autoComplete="email"
                  required
                  className="w-full rounded bg-surface-container-low border border-outline-variant text-on-surface placeholder-outline pl-10 pr-4 py-3 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </label>

            {/* Password Field */}
            {mode !== 'forgot' && (
              <label className="flex flex-col gap-2 w-full">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-lg text-on-surface">Password</span>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative flex items-center">
                  <Lock
                    className="w-4 h-4 absolute left-3 text-outline pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'signup' ? 'Create a password' : 'Enter your password'
                    }
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    required
                    className="w-full rounded bg-surface-container-low border border-outline-variant text-on-surface placeholder-outline pl-10 pr-12 py-3 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 inline-flex items-center justify-center text-outline hover:text-on-surface transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </label>
            )}

            {error && (
              <p className="font-body text-body-md text-error text-center" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-primary-container text-on-primary-container hover:bg-secondary-container transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="font-label text-label-lg">
                {mode === 'signin' && 'Sign In'}
                {mode === 'signup' && 'Create Account'}
                {mode === 'forgot' && 'Send Reset Link'}
              </span>
            </button>

            {statusMessage && (
              <p className="font-body text-body-md text-primary text-center" role="status">
                {statusMessage}
              </p>
            )}

            <div className="text-center font-body text-body-md text-on-surface-variant">
              {mode === 'signin' ? (
                <>
                  New to LinkedOut?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-label text-label-lg text-primary hover:underline cursor-pointer"
                  >
                    Create account
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="font-label text-label-lg text-primary hover:underline cursor-pointer"
                >
                  Back to Sign In
                </button>
              )}
            </div>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-outline-variant" />
            <span className="font-label text-label-sm text-outline whitespace-nowrap">
              OR ACCESS WITHOUT SIGNING IN
            </span>
            <div className="flex-1 h-px bg-outline-variant" />
          </div>

          {/* Guest Mode Entry */}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={onContinueGuest}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-surface-container-high text-on-surface border border-primary hover:bg-surface-container-highest transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Headphones className="w-4 h-4 text-primary" aria-hidden="true" />
              <span className="font-label text-label-lg">Continue as Guest</span>
            </button>
            <p className="font-body text-body-md text-on-surface-variant text-center">
              Browse musicians, genres, and open collaborations instantly—no account required.
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}
