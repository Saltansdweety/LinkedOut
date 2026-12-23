import { useState } from 'react';
import {
  Compass,
  Disc3,
  Gamepad2,
  MapPin,
  Mic,
  Music,
  SlidersHorizontal,
} from 'lucide-react';
import { HERO_STUDIO_IMAGE } from '../data/artists';
import { RoleFilter, ViewRoute } from '../types';

interface HomePageProps {
  onNavigate: (route: ViewRoute, sectionId?: string, initialFilter?: RoleFilter) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <main id="top" className="flex-1">
      {/* Hero Section */}
      <section className="py-16 md:py-section border-b border-outline-variant">
        <div className="max-w-6xl mx-auto px-6 md:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-surface-container-high border border-outline-variant">
              <Music className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              <span className="font-label text-label-sm text-primary">
                THE NETWORK FOR MUSICIANS
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Don&apos;t just make connections. <span className="text-primary">Make music.</span>
            </h1>

            <p className="font-headline text-headline-md text-on-surface-variant text-pretty">
              Your next collaboration starts here.
            </p>

            <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
              Connect with rappers, producers, singers, and songwriters ready to build real
              projects—matched by sound, genre, and city.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-primary-container text-on-primary-container hover:bg-secondary-container transition-colors duration-state-change whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-lg">Enter Guest Mode</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-surface-container-high text-on-surface border border-outline-variant hover:bg-surface-container-highest transition-colors duration-state-change whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="font-label text-label-lg">Log In to Studio</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-lg overflow-hidden bg-surface-container border border-outline-variant">
              {heroImgError ? (
                <div className="w-full h-80 md:h-96 bg-gradient-to-br from-secondary-container/60 via-surface-container to-surface-container-lowest flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <Disc3 className="w-12 h-12 text-primary" aria-hidden="true" />
                  <p className="font-headline text-title-lg text-on-surface">
                    Studio Collaboration Space
                  </p>
                  <p className="font-body text-body-md text-on-surface-variant max-w-xs">
                    Connect across genres and cities to build your next release.
                  </p>
                </div>
              ) : (
                <img
                  src={HERO_STUDIO_IMAGE}
                  alt="Music producer and vocalist collaborating at a dark studio mixing console under purple lighting"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-80 md:h-96 object-cover"
                />
              )}
              <div className="p-5 bg-surface-container-low border-t border-outline-variant flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Disc3 className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-on-surface truncate">
                      Session-Ready Matching
                    </p>
                    <p className="font-body text-body-md text-on-surface-variant truncate">
                      Rappers, Producers, Singers &amp; Songwriters
                    </p>
                  </div>
                </div>
                <span className="font-mono text-mono-md text-primary tabular-nums whitespace-nowrap shrink-0 hidden sm:inline">
                  NO SIGN-IN NEEDED
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bio Section */}
      <section
        id="about"
        className="py-16 md:py-section bg-surface-container-low border-b border-outline-variant"
      >
        <div className="max-w-6xl mx-auto px-6 md:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 flex flex-col gap-3">
            <span className="font-label text-label-sm text-primary">WHO WE ARE</span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
              Built for independent creators.
            </h2>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-8">
            <article className="rounded-md bg-surface-container border border-outline-variant p-8 flex flex-col gap-5">
              <p className="font-body text-body-lg text-on-surface text-pretty leading-relaxed">
                LinkedOut is a digital networking and collaboration platform that connects
                independent musicians, artists, producers, rappers and songwriters based on their
                musical interests, genres and location.
              </p>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty leading-relaxed">
                We help musicians discover like-minded creatives, find collaboration opportunities
                and build professional relationships, making it easier to turn individual talent
                into successful music projects.
              </p>
            </article>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
              <button
                type="button"
                onClick={() => onNavigate('discover', undefined, 'singer')}
                className="rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-2 h-full text-left hover:border-primary transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Mic className="w-5 h-5 text-primary" aria-hidden="true" />
                <h3 className="font-title text-title-md text-on-surface">
                  Rappers &amp; Vocalists
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Find beats, hooks, and studio partners.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('discover', undefined, 'producer')}
                className="rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-2 h-full text-left hover:border-primary transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <SlidersHorizontal className="w-5 h-5 text-primary" aria-hidden="true" />
                <h3 className="font-title text-title-md text-on-surface">
                  Producers &amp; Mixers
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Match with artists who fit your sonic lane.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('discover', undefined, 'all')}
                className="rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-2 h-full text-left hover:border-primary transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <MapPin className="w-5 h-5 text-primary" aria-hidden="true" />
                <h3 className="font-title text-title-md text-on-surface">
                  Genre &amp; City Filters
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Collaborate locally or across borders.
                </p>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Proposition & START GAME Section (kept faithfully as requested) */}
      <section id="proposition" className="py-16 md:py-section">
        <div className="max-w-4xl mx-auto px-6 md:px-page-margin">
          <article className="rounded-md bg-surface-container border border-primary p-8 md:p-12 flex flex-col items-center text-center gap-6">
            <span className="font-label text-label-sm text-primary">OUR PROPOSITION</span>

            <h2 className="font-headline text-headline-lg text-on-surface text-balance">
              We are seeking
            </h2>

            <div className="px-8 py-4 rounded-md bg-surface-container-lowest border border-outline-variant">
              <span className="font-display text-display-lg-mobile md:text-display-lg text-primary tabular-nums">
                $25,000
              </span>
            </div>

            <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
              We&apos;ll get into the full roadmap and details later. Ready to step into the
              LinkedOut experience?
            </p>

            {/* Big START GAME Button right after the $25,000 mark */}
            <div className="pt-2 w-full flex flex-col items-center gap-4">
              <button
                id="start-game-btn"
                type="button"
                onClick={() => onNavigate('game')}
                className="inline-flex items-center justify-center gap-3 px-12 py-5 rounded-md bg-primary-container text-on-primary-container hover:bg-secondary-container transition-colors duration-state-change whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Gamepad2 className="w-6 h-6" aria-hidden="true" />
                <span className="font-headline text-headline-md tracking-wide">START GAME</span>
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-surface-container-lowest border-t border-outline-variant py-8">
        <div className="max-w-6xl mx-auto px-6 md:px-page-margin flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <span className="font-headline text-title-md text-on-surface">
              Linked<span className="text-primary">OUT</span>
            </span>
            <span className="font-body text-body-md text-on-surface-variant">
              Don&apos;t just make connections. Make music.
            </span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change cursor-pointer"
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change cursor-pointer"
            >
              Guest Mode
            </button>
          </div>
        </div>
      </footer>
    </main>
  );
}
