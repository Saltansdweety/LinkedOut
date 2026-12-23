import { useState } from 'react';
import { Bookmark, Check, MapPin, Music2, Play, Square, X } from 'lucide-react';
import { Artist, CollabRequest } from '../types';

interface ArtistDetailModalProps {
  artist: Artist;
  isSignedIn: boolean;
  isSaved: boolean;
  isPlaying: boolean;
  existingRequest?: CollabRequest;
  onClose: () => void;
  onToggleSave: (artistId: string) => void;
  onTogglePreview: (artist: Artist) => void;
  onCollabAction: (artist: Artist) => void;
  onCancelRequest: (requestId: string) => void;
}

export function ArtistDetailModal({
  artist,
  isSignedIn,
  isSaved,
  isPlaying,
  existingRequest,
  onClose,
  onToggleSave,
  onTogglePreview,
  onCollabAction,
  onCancelRequest,
}: ArtistDetailModalProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="artist-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-md bg-surface-container border border-outline-variant p-6 sm:p-8 flex flex-col gap-6 max-h-[90vh] overflow-y-auto animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            {imgError ? (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border border-outline-variant bg-secondary-container text-on-secondary-container flex items-center justify-center font-headline text-headline-md shrink-0">
                {artist.initials}
              </div>
            ) : (
              <img
                src={artist.avatarUrl}
                alt={`Portrait of ${artist.name}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border border-outline-variant shrink-0"
              />
            )}
            <div className="flex flex-col gap-1">
              <h2
                id="artist-modal-title"
                className="font-headline text-headline-md text-on-surface"
              >
                {artist.name}
              </h2>
              <p className="font-label text-label-lg text-primary">{artist.roleLabel}</p>
              <p className="inline-flex items-center gap-1.5 font-body text-body-md text-on-surface-variant">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{artist.location}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="p-2 rounded text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-4 border-t border-outline-variant pt-5">
          <p className="font-body text-body-md text-on-surface leading-relaxed">
            {artist.extendedBio}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-outline">Sound Profile</span>
              <span className="font-body text-body-md text-on-surface">
                {artist.genres.join(' · ')} ·{' '}
                <span className="font-mono text-primary tabular-nums">{artist.bpm} BPM</span>
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-outline">Sessions</span>
              <span className="font-body text-body-md text-on-surface">
                {artist.sessionFormat}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-outline">Currently Seeking</span>
            <p className="font-body text-body-md text-on-surface-variant">{artist.lookingFor}</p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-outline">Selected Credits</span>
            <ul className="flex flex-col gap-1.5">
              {artist.credits.map((credit) => (
                <li
                  key={credit}
                  className="font-body text-body-md text-on-surface-variant flex items-center gap-2"
                >
                  <Music2 className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                  <span>{credit}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onTogglePreview(artist)}
            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded border transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isPlaying
                ? 'bg-secondary-container/40 border-primary text-on-surface'
                : 'bg-surface-container-low border-outline-variant text-on-surface hover:border-outline'
            }`}
          >
            <span className="inline-flex items-center gap-3">
              <span
                className={`w-8 h-8 rounded-full inline-flex items-center justify-center ${
                  isPlaying
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-high text-primary'
                }`}
              >
                {isPlaying ? (
                  <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" aria-hidden="true" />
                )}
              </span>
              <span className="flex flex-col text-left">
                <span className="font-title text-title-md text-on-surface">
                  {artist.previewTitle}
                </span>
                <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                  {artist.bpm} BPM · {artist.previewKey}
                </span>
              </span>
            </span>
            <span className="font-label text-label-sm text-primary">
              {isPlaying ? 'Stop' : 'Play Sketch'}
            </span>
          </button>

          {existingRequest && (
            <div className="rounded bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-success">
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Collaboration Request Sent
                </span>
                <button
                  type="button"
                  onClick={() => onCancelRequest(existingRequest.id)}
                  className="font-label text-label-sm text-error hover:underline cursor-pointer"
                >
                  Withdraw
                </button>
              </div>
              <p className="font-title text-title-md text-on-surface">
                {existingRequest.projectTitle}
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                {existingRequest.message}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-outline-variant">
          <button
            type="button"
            onClick={() => onToggleSave(artist.id)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isSaved
                ? 'bg-surface-container-high border-primary text-primary'
                : 'bg-surface-container-high border-outline-variant text-on-surface hover:bg-surface-container-highest'
            }`}
          >
            <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
            <span className="font-label text-label-lg whitespace-nowrap">
              {isSaved ? 'Saved' : 'Save'}
            </span>
          </button>

          {!existingRequest && (
            <button
              type="button"
              onClick={() => onCollabAction(artist)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container hover:bg-secondary-container transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="font-label text-label-lg whitespace-nowrap">
                {isSignedIn ? 'Request Collab' : 'Sign In to Collab'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
