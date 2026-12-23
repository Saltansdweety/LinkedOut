import { useState } from 'react';
import { Bookmark, LogOut, Send, Trash2, X } from 'lucide-react';
import { Artist, CollabRequest, UserSession, ViewRoute } from '../types';

interface MyStudioDrawerProps {
  session: UserSession | null;
  savedArtists: Artist[];
  requests: CollabRequest[];
  onClose: () => void;
  onNavigate: (route: ViewRoute) => void;
  onOpenProfile: (artist: Artist) => void;
  onRemoveSaved: (artistId: string) => void;
  onCancelRequest: (requestId: string) => void;
  onSignOut: () => void;
}

export function MyStudioDrawer({
  session,
  savedArtists,
  requests,
  onClose,
  onNavigate,
  onOpenProfile,
  onRemoveSaved,
  onCancelRequest,
  onSignOut,
}: MyStudioDrawerProps) {
  const [tab, setTab] = useState<'requests' | 'saved'>(session ? 'requests' : 'saved');

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="My Studio"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-surface-container border-l border-outline-variant p-6 flex flex-col gap-6 overflow-y-auto animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-primary">
              {session ? 'SIGNED IN STUDIO' : 'GUEST SESSION'}
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">
              {session ? session.displayName : 'Saved Collaborators'}
            </h2>
            {session ? (
              <p className="font-body text-body-md text-on-surface-variant">
                {session.email}
              </p>
            ) : (
              <p className="font-body text-body-md text-on-surface-variant">
                Sign in to send collaboration pitches and track responses.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-2 rounded text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 border-b border-outline-variant pb-4">
          <button
            type="button"
            onClick={() => setTab('requests')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded font-label text-label-sm transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
              tab === 'requests'
                ? 'bg-secondary-container text-on-secondary-container border border-primary'
                : 'bg-surface-container-high text-on-surface-variant border border-outline-variant hover:text-on-surface'
            }`}
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Requests ({requests.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded font-label text-label-sm transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
              tab === 'saved'
                ? 'bg-secondary-container text-on-secondary-container border border-primary'
                : 'bg-surface-container-high text-on-surface-variant border border-outline-variant hover:text-on-surface'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Saved ({savedArtists.length})</span>
          </button>
        </div>

        <div className="flex-1 flex flex-col gap-3">
          {tab === 'requests' ? (
            requests.length === 0 ? (
              <div className="py-12 text-center flex flex-col items-center gap-3">
                <p className="font-title text-title-md text-on-surface">
                  No collaboration requests yet
                </p>
                <p className="font-body text-body-md text-on-surface-variant max-w-xs">
                  {session
                    ? 'Open any musician card to pitch a session or track feature.'
                    : 'Sign in first to send collaboration pitches directly to artists.'}
                </p>
              </div>
            ) : (
              requests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-md bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-title text-title-md text-on-surface">
                        {req.projectTitle}
                      </p>
                      <p className="font-label text-label-sm text-primary">
                        To {req.artistName} · {req.collabType}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCancelRequest(req.id)}
                      aria-label={`Withdraw request to ${req.artistName}`}
                      className="p-1.5 rounded text-outline hover:text-error transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">{req.message}</p>
                  <p className="font-mono text-label-sm text-outline tabular-nums">
                    {req.bpmOrKey}
                  </p>
                </div>
              ))
            )
          ) : savedArtists.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-3">
              <p className="font-title text-title-md text-on-surface">No saved musicians yet</p>
              <p className="font-body text-body-md text-on-surface-variant max-w-xs">
                Bookmark producers, vocalists, or lyricists while browsing to revisit them later.
              </p>
            </div>
          ) : (
            savedArtists.map((artist) => (
              <div
                key={artist.id}
                className="rounded-md bg-surface-container-low border border-outline-variant p-4 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenProfile(artist);
                  }}
                  className="text-left flex flex-col gap-0.5 min-w-0 cursor-pointer"
                >
                  <span className="font-title text-title-md text-on-surface hover:text-primary transition-colors truncate">
                    {artist.name}
                  </span>
                  <span className="font-label text-label-sm text-primary truncate">
                    {artist.roleLabel} · {artist.location}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveSaved(artist.id)}
                  aria-label={`Remove ${artist.name} from saved`}
                  className="p-1.5 rounded text-outline hover:text-error transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="pt-4 border-t border-outline-variant flex flex-col gap-3">
          {session ? (
            <button
              type="button"
              onClick={onSignOut}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-surface-container-high text-on-surface border border-outline-variant hover:bg-surface-container-highest transition-colors duration-state-change font-label text-label-lg cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('login');
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container hover:bg-secondary-container transition-colors duration-state-change font-label text-label-lg cursor-pointer"
            >
              <span>Log In to Studio</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
