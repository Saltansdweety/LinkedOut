import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { Artist } from '../types';

interface CollabModalProps {
  artist: Artist;
  onClose: () => void;
  onSubmit: (data: {
    projectTitle: string;
    collabType: string;
    bpmOrKey: string;
    message: string;
  }) => void;
}

const COLLAB_TYPES = [
  'Single / Track Feature',
  'Beat Pack / Production',
  'Hook & Topline Writing',
  'EP / Full Project',
  'Remote Session',
];

export function CollabModal({ artist, onClose, onSubmit }: CollabModalProps) {
  const [projectTitle, setProjectTitle] = useState('');
  const [collabType, setCollabType] = useState(COLLAB_TYPES[0]);
  const [bpmOrKey, setBpmOrKey] = useState(`${artist.bpm} BPM · ${artist.previewKey}`);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!projectTitle.trim()) {
      setError('Add a short project or track title.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Share a brief note about your vision (at least 10 characters).');
      return;
    }
    setError('');
    onSubmit({
      projectTitle: projectTitle.trim(),
      collabType,
      bpmOrKey: bpmOrKey.trim(),
      message: message.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="collab-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-md bg-surface-container border border-outline-variant p-6 sm:p-8 flex flex-col gap-6 animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-primary">COLLABORATION REQUEST</span>
            <h2
              id="collab-modal-title"
              className="font-headline text-headline-md text-on-surface"
            >
              Pitch {artist.name}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {artist.roleLabel} · {artist.location}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-on-surface">Project Title</span>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="e.g., After Hours EP Track 2"
              className="w-full rounded bg-surface-container-low border border-outline-variant text-on-surface placeholder-outline px-4 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">Collab Type</span>
              <select
                value={collabType}
                onChange={(e) => setCollabType(e.target.value)}
                className="w-full rounded bg-surface-container-low border border-outline-variant text-on-surface px-3 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                {COLLAB_TYPES.map((type) => (
                  <option key={type} value={type} className="bg-surface-container text-on-surface">
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">Tempo &amp; Key</span>
              <input
                type="text"
                value={bpmOrKey}
                onChange={(e) => setBpmOrKey(e.target.value)}
                placeholder="138 BPM · F minor"
                className="w-full rounded bg-surface-container-low border border-outline-variant text-on-surface placeholder-outline px-4 py-2.5 font-mono text-mono-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-on-surface">Message</span>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Share your sound, timeline, and what you'd like to build with ${artist.name}...`}
              className="w-full rounded bg-surface-container-low border border-outline-variant text-on-surface placeholder-outline px-4 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none resize-none"
            />
          </label>

          {error && (
            <p className="font-body text-body-md text-error" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded bg-surface-container-high text-on-surface border border-outline-variant hover:bg-surface-container-highest transition-colors duration-state-change font-label text-label-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded bg-primary-container text-on-primary-container hover:bg-secondary-container transition-colors duration-state-change font-label text-label-lg cursor-pointer"
            >
              Send Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
