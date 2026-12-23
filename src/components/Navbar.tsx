import { ArrowLeft, AudioWaveform, Headphones, User } from 'lucide-react';
import { UserSession, ViewRoute } from '../types';

interface NavbarProps {
  route: ViewRoute;
  session: UserSession | null;
  savedCount: number;
  requestsCount: number;
  onNavigate: (route: ViewRoute, sectionId?: string) => void;
  onOpenStudio: () => void;
}

export function Navbar({
  route,
  session,
  savedCount,
  requestsCount,
  onNavigate,
  onOpenStudio,
}: NavbarProps) {
  const studioTotal = savedCount + requestsCount;

  const brand = (
    <button
      type="button"
      onClick={() => onNavigate('home', 'top')}
      className="inline-flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded whitespace-nowrap shrink-0 cursor-pointer"
    >
      <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-on-primary-container shrink-0">
        <AudioWaveform className="w-5 h-5" aria-hidden="true" />
      </span>
      <span className="font-headline text-headline-md text-on-surface tracking-tight">
        Linked<span className="text-primary">OUT</span>
      </span>
    </button>
  );

  if (route === 'login') {
    return (
      <header className="border-b border-outline-variant bg-surface-container-lowest">
        <div className="max-w-6xl mx-auto px-6 md:px-page-margin h-20 flex items-center justify-between gap-4">
          {brand}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-2 py-1"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </div>
      </header>
    );
  }

  if (route === 'discover') {
    return (
      <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-6xl mx-auto px-6 md:px-page-margin h-20 flex items-center justify-between gap-6">
          {brand}

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {session ? (
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high text-primary border border-primary hover:bg-surface-container-highest transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-sm hidden sm:inline">
                  {session.displayName}
                </span>
                <span className="font-label text-label-sm sm:hidden">Studio</span>
                {studioTotal > 0 && (
                  <span className="font-mono text-label-sm text-on-primary bg-primary px-1.5 py-0.5 rounded-full leading-none tabular-nums">
                    {studioTotal}
                  </span>
                )}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high text-primary border border-primary hover:bg-surface-container-highest transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  title="View saved collaborators"
                >
                  <Headphones className="w-4 h-4" aria-hidden="true" />
                  <span className="font-label text-label-sm">
                    Guest Mode Active
                  </span>
                  {savedCount > 0 && (
                    <span className="font-mono text-label-sm text-on-primary bg-primary px-1.5 py-0.5 rounded-full leading-none tabular-nums">
                      {savedCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container hover:bg-secondary-container transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="font-label text-label-lg">Log In</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
      <div className="max-w-6xl mx-auto px-6 md:px-page-margin h-20 flex items-center justify-between gap-6">
        {brand}

        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          <button
            type="button"
            onClick={() => onNavigate('home', 'about')}
            className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-1 py-0.5"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home', 'proposition')}
            className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-1 py-0.5"
          >
            Seed Round
          </button>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-1 py-0.5"
          >
            Explore Talent
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-surface-container-high text-on-surface border border-outline-variant hover:bg-surface-container-highest transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Headphones className="w-4 h-4 text-primary" aria-hidden="true" />
            <span className="font-label text-label-lg">Guest Mode</span>
          </button>
          {session ? (
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container hover:bg-secondary-container transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-lg">My Studio</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container hover:bg-secondary-container transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="font-label text-label-lg">Log In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
