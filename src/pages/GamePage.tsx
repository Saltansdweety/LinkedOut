import { useEffect } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';

interface GamePageProps {
  onExit: () => void;
}

export function GamePage({ onExit }: GamePageProps) {
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'linkedout:exit-game') {
        onExit();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onExit]);

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-background">
      {/* Minimal non-obtrusive top return strip */}
      <div className="h-12 px-4 sm:px-6 bg-surface-container-lowest border-b border-outline-variant flex items-center justify-between gap-4 shrink-0">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-2 font-label text-label-sm text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to LinkedOut</span>
        </button>

        <span className="font-headline text-title-md text-on-surface whitespace-nowrap hidden sm:inline">
          Linked<span className="text-primary">OUT</span> 3D
        </span>

        <a
          href="./game/index.html"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary hover:underline whitespace-nowrap"
        >
          <span>Full Tab</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* Standalone vanilla JS Three.js ES-module game */}
      <iframe
        title="LinkedOut 3D Game"
        src="./game/index.html"
        className="w-full flex-1 border-0 bg-background"
        allow="autoplay"
      />
    </div>
  );
}
