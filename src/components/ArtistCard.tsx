import { useState } from 'react';
import { Bookmark, Check, Play, Square } from 'lucide-react';
import { Artist, CollabRequest } from '../types';

interface ArtistCardProps {
  artist: Artist;
  isSignedIn: boolean;
  isSaved: boolean;
  isPlaying: boolean;
  existingRequest?: CollabRequest;
  onToggleSave: (artistId: string) => void;
  onTogglePreview: (artist: Artist) => void;
  onOpenProfile: (artist: Artist) => void;
  onCollabAction: (artist: Artist) => void;
}

export function ArtistCard({
  artist,
  isSignedIn,
  isSaved,
  isPlaying,
  existingRequest,
  onToggleSave,
  onTogglePreview,
  onOpenProfile,
  onCollabAction,
}: ArtistCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="h-full rounded-md bg-surface-container border border-outline-variant p-6 flex flex-col justify-between gap-5 transition-colors duration-state-change hover:border-outline">
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenProfile(artist)}
            className="flex items-center gap-4 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
          >
            {imgError ? (
              <div className="w-16 h-16 rounded-full border border-outline-variant bg-secondary-container text-on-secondary-container flex items-center justify-center font-headline text-title-lg shrink-0">
                {artist.initials}
              </div>
            ) : (
              <img
                src={artist.avatarUrl}
                alt={`Portrait of ${artist.name}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-16 h-16 rounded-full object-cover border border-outline-variant shrink-0"
              />
            )}
            <div className="flex flex-col gap-1 min-w-0">
              <h2 className="font-title text-title-lg text-on-surface group-hover:text-primary transition-colors duration-state-change truncate">
                {artist.name}
              </h2>
              <p className="font-label text-label-sm text-primary truncate">
                {artist.roleLabel} · {artist.location}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(artist.id)}
            aria-label={isSaved ? `Remove ${artist.name} from saved` : `Save ${artist.name}`}
            aria-pressed={isSaved}
            className={`p-2 rounded transition-colors duration-state-change cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isSaved
                ? 'text-primary bg-surface-container-high'
                : 'text-outline hover:text-on-surface hover:bg-surface-container-high'
            }`}
          >
            <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <p className="font-body text-body-md text-on-surface-variant">{artist.bio}</p>

        {/* Genre & BPM metadata (clean unboxed text with typographic separators) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-label-sm font-label">
          <span className="text-on-surface">{artist.genres.join(' · ')}</span>
          <span className="text-outline" aria-hidden="true">·</span>
          <span className="font-mono text-primary tabular-nums">{artist.bpm} BPM</span>
          <span className="text-outline" aria-hidden="true">·</span>
          <span className="text-on-surface-variant">{artist.previewKey}</span>
        </div>

        {/* Interactive sound preview strip */}
        <button
          type="button"
          onClick={() => onTogglePreview(artist)}
          className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded border transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            isPlaying
              ? 'bg-secondary-container/40 border-primary text-on-surface'
              : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-outline hover:text-on-surface'
          }`}
        >
          <span className="inline-flex items-center gap-2.5 min-w-0">
            <span
              className={`w-7 h-7 rounded-full inline-flex items-center justify-center shrink-0 ${
                isPlaying
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-high text-primary'
              }`}
            >
              {isPlaying ? (
                <Square className="w-3 h-3 fill-current" aria-hidden="true" />
              ) : (
                <Play className="w-3 h-3 fill-current ml-0.5" aria-hidden="true" />
              )}
            </span>
            <span className="font-label text-label-sm truncate">{artist.previewTitle}</span>
          </span>

          {isPlaying ? (
            <span className="inline-flex items-end gap-0.5 h-3.5 shrink-0" aria-hidden="true">
              <span className="w-0.5 h-full bg-primary animate-eq-bar" />
              <span
                className="w-0.5 h-full bg-primary animate-eq-bar"
                style={{ animationDelay: '140ms' }}
              />
              <span
                className="w-0.5 h-full bg-primary animate-eq-bar"
                style={{ animationDelay: '280ms' }}
              />
            </span>
          ) : (
            <span className="font-mono text-label-sm text-outline shrink-0">Preview</span>
          )}
        </button>
      </div>

      <footer className="pt-4 border-t border-outline-variant flex items-center gap-3">
        {existingRequest ? (
          <button
            type="button"
            onClick={() => onOpenProfile(artist)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-surface-container-high text-success border border-outline-variant hover:bg-surface-container-highest transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-lg whitespace-nowrap">Request Sent</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onCollabAction(artist)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary-container text-on-primary-container hover:bg-secondary-container transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="font-label text-label-lg whitespace-nowrap">
              {isSignedIn ? 'Request Collab' : 'Sign In to Collab'}
            </span>
          </button>
        )}
      </footer>
    </article>
  );
}
