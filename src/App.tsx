import { useEffect, useMemo, useRef, useState } from 'react';
import { ArtistDetailModal } from './components/ArtistDetailModal';
import { CollabModal } from './components/CollabModal';
import { MyStudioDrawer } from './components/MyStudioDrawer';
import { Navbar } from './components/Navbar';
import { Toast } from './components/Toast';
import { ARTISTS } from './data/artists';
import { DiscoveryPage } from './pages/DiscoveryPage';
import { GamePage } from './pages/GamePage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import {
  Artist,
  CollabRequest,
  RoleFilter,
  ToastMessage,
  UserSession,
  ViewRoute,
} from './types';
import { audioPreview } from './utils/audioPreview';

const STORAGE_KEYS = {
  session: 'linkedout_session_v1',
  saved: 'linkedout_saved_v1',
  requests: 'linkedout_requests_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function getInitialRoute(): ViewRoute {
  const hash = window.location.hash.replace('#', '');
  if (hash === 'discover' || hash === 'login' || hash === 'home' || hash === 'game') {
    return hash;
  }
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<ViewRoute>(getInitialRoute);
  const [session, setSession] = useState<UserSession | null>(() =>
    readJson<UserSession | null>(STORAGE_KEYS.session, null)
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.saved, [])
  );
  const [requests, setRequests] = useState<CollabRequest[]>(() =>
    readJson<CollabRequest[]>(STORAGE_KEYS.requests, [])
  );

  const [activeFilter, setActiveFilter] = useState<RoleFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [collabArtist, setCollabArtist] = useState<Artist | null>(null);
  const [pendingCollabArtist, setPendingCollabArtist] = useState<Artist | null>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (text: string, tone: ToastMessage['tone'] = 'default') => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    try {
      if (session) {
        window.localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.session);
      }
    } catch {
      // Ignore storage quota issues
    }
  }, [session]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.requests, JSON.stringify(requests));
    } catch {
      // Ignore storage quota issues
    }
  }, [requests]);

  useEffect(() => {
    const handleHashChange = () => {
      const next = getInitialRoute();
      setRoute(next);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      audioPreview.stop();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const requestsByArtistId = useMemo(() => {
    const map: Record<string, CollabRequest> = {};
    for (const req of requests) {
      map[req.artistId] = req;
    }
    return map;
  }, [requests]);

  const savedArtists = useMemo(
    () => ARTISTS.filter((artist) => savedIds.includes(artist.id)),
    [savedIds]
  );

  const handleNavigate = (
    nextRoute: ViewRoute,
    sectionId?: string,
    initialFilter?: RoleFilter
  ) => {
    if (nextRoute !== 'discover') {
      audioPreview.stop();
      setPlayingId(null);
    }
    if (initialFilter) {
      setActiveFilter(initialFilter);
      setSearchQuery('');
    }
    if (nextRoute !== 'login') {
      setPendingCollabArtist(null);
    }

    setRoute(nextRoute);
    if (window.location.hash !== `#${nextRoute}`) {
      window.history.pushState(null, '', `#${nextRoute}`);
    }

    if (nextRoute === 'home' && sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleTogglePreview = (artist: Artist) => {
    if (playingId === artist.id) {
      audioPreview.stop();
      setPlayingId(null);
      return;
    }
    audioPreview.play(artist.id, artist.role, artist.bpm);
    setPlayingId(artist.id);
  };

  const handleToggleSave = (artistId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(artistId);
      const artist = ARTISTS.find((a) => a.id === artistId);
      if (exists) {
        if (artist) showToast(`Removed ${artist.name} from saved.`);
        return prev.filter((id) => id !== artistId);
      }
      if (artist) showToast(`Saved ${artist.name} to your studio list.`, 'success');
      return [...prev, artistId];
    });
  };

  const handleCollabAction = (artist: Artist) => {
    if (!session) {
      setSelectedArtist(null);
      setPendingCollabArtist(artist);
      handleNavigate('login');
      return;
    }
    setSelectedArtist(null);
    setCollabArtist(artist);
  };

  const handleSignIn = (nextSession: UserSession) => {
    setSession(nextSession);
    const targetArtist = pendingCollabArtist;
    setPendingCollabArtist(null);
    setRoute('discover');
    window.history.pushState(null, '', '#discover');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (targetArtist) {
      setCollabArtist(targetArtist);
      showToast(`Signed in as ${nextSession.displayName}. Ready to pitch ${targetArtist.name}.`, 'success');
    } else {
      showToast(`Welcome to LinkedOut, ${nextSession.displayName}.`, 'success');
    }
  };

  const handleSignOut = () => {
    setSession(null);
    setStudioOpen(false);
    showToast('Signed out. You are now browsing in Guest Mode.');
  };

  const handleSubmitCollab = (data: {
    projectTitle: string;
    collabType: string;
    bpmOrKey: string;
    message: string;
  }) => {
    if (!collabArtist) return;
    const newReq: CollabRequest = {
      id: `${collabArtist.id}-${Date.now()}`,
      artistId: collabArtist.id,
      artistName: collabArtist.name,
      artistRole: collabArtist.roleLabel,
      projectTitle: data.projectTitle,
      collabType: data.collabType,
      bpmOrKey: data.bpmOrKey,
      message: data.message,
      createdAt: new Date().toISOString(),
    };
    setRequests((prev) => [newReq, ...prev.filter((r) => r.artistId !== collabArtist.id)]);
    showToast(`Collaboration request sent to ${collabArtist.name}.`, 'success');
    setCollabArtist(null);
  };

  const handleCancelRequest = (requestId: string) => {
    const req = requests.find((r) => r.id === requestId);
    setRequests((prev) => prev.filter((r) => r.id !== requestId));
    if (req) {
      showToast(`Withdrew request to ${req.artistName}.`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {route !== 'game' && (
        <Navbar
          route={route}
          session={session}
          savedCount={savedIds.length}
          requestsCount={requests.length}
          onNavigate={handleNavigate}
          onOpenStudio={() => setStudioOpen(true)}
        />
      )}

      {route === 'home' && <HomePage onNavigate={handleNavigate} />}

      {route === 'game' && <GamePage onExit={() => handleNavigate('home', 'proposition')} />}

      {route === 'discover' && (
        <DiscoveryPage
          artists={ARTISTS}
          activeFilter={activeFilter}
          searchQuery={searchQuery}
          isSignedIn={Boolean(session)}
          savedIds={savedIds}
          playingId={playingId}
          requestsByArtistId={requestsByArtistId}
          onFilterChange={setActiveFilter}
          onSearchChange={setSearchQuery}
          onNavigate={handleNavigate}
          onToggleSave={handleToggleSave}
          onTogglePreview={handleTogglePreview}
          onOpenProfile={setSelectedArtist}
          onCollabAction={handleCollabAction}
        />
      )}

      {route === 'login' && (
        <LoginPage
          pendingArtistName={pendingCollabArtist?.name ?? null}
          onSignIn={handleSignIn}
          onContinueGuest={() => {
            setPendingCollabArtist(null);
            handleNavigate('discover');
          }}
        />
      )}

      {selectedArtist && (
        <ArtistDetailModal
          artist={selectedArtist}
          isSignedIn={Boolean(session)}
          isSaved={savedIds.includes(selectedArtist.id)}
          isPlaying={playingId === selectedArtist.id}
          existingRequest={requestsByArtistId[selectedArtist.id]}
          onClose={() => setSelectedArtist(null)}
          onToggleSave={handleToggleSave}
          onTogglePreview={handleTogglePreview}
          onCollabAction={handleCollabAction}
          onCancelRequest={handleCancelRequest}
        />
      )}

      {collabArtist && (
        <CollabModal
          artist={collabArtist}
          onClose={() => setCollabArtist(null)}
          onSubmit={handleSubmitCollab}
        />
      )}

      {studioOpen && (
        <MyStudioDrawer
          session={session}
          savedArtists={savedArtists}
          requests={requests}
          onClose={() => setStudioOpen(false)}
          onNavigate={handleNavigate}
          onOpenProfile={setSelectedArtist}
          onRemoveSaved={handleToggleSave}
          onCancelRequest={handleCancelRequest}
          onSignOut={handleSignOut}
        />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
