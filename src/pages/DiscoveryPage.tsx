import { ArrowLeft, Search, X } from 'lucide-react';
import { ArtistCard } from '../components/ArtistCard';
import { Artist, CollabRequest, RoleFilter, ViewRoute } from '../types';

interface DiscoveryPageProps {
  artists: Artist[];
  activeFilter: RoleFilter;
  searchQuery: string;
  isSignedIn: boolean;
  savedIds: string[];
  playingId: string | null;
  requestsByArtistId: Record<string, CollabRequest>;
  onFilterChange: (filter: RoleFilter) => void;
  onSearchChange: (query: string) => void;
  onNavigate: (route: ViewRoute) => void;
  onToggleSave: (artistId: string) => void;
  onTogglePreview: (artist: Artist) => void;
  onOpenProfile: (artist: Artist) => void;
  onCollabAction: (artist: Artist) => void;
}

const ROLE_FILTERS: { id: RoleFilter; label: string }[] = [
  { id: 'all', label: 'All Creatives' },
  { id: 'producer', label: 'Producers' },
  { id: 'singer', label: 'Singers & Songwriters' },
  { id: 'rapper', label: 'Rappers' },
];

export function DiscoveryPage({
  artists,
  activeFilter,
  searchQuery,
  isSignedIn,
  savedIds,
  playingId,
  requestsByArtistId,
  onFilterChange,
  onSearchChange,
  onNavigate,
  onToggleSave,
  onTogglePreview,
  onOpenProfile,
  onCollabAction,
}: DiscoveryPageProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredArtists = artists.filter((artist) => {
    const matchesRole = activeFilter === 'all' || artist.role === activeFilter;
    const matchesQuery = !normalizedQuery || artist.searchText.includes(normalizedQuery);
    return matchesRole && matchesQuery;
  });

  const resetFilters = () => {
    onFilterChange('all');
    onSearchChange('');
  };

  return (
    <main className="flex-1 py-12">
      <div className="max-w-6xl mx-auto px-6 md:px-page-margin flex flex-col gap-10">
        {/* Guest Mode Banner & Title */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-outline-variant pb-8">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-primary">
              {isSignedIn ? 'STUDIO DISCOVERY' : 'NO SIGN-IN REQUIRED'}
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
              Discover Collaborators
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant max-w-prose">
              {isSignedIn
                ? 'Filter by role, genre, or city, preview sonic sketches, and send collaboration requests directly.'
                : 'You are browsing in Guest Mode. Filter by role, genre, or city to preview active musicians ready for their next project.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-surface-container-high text-on-surface border border-outline-variant hover:bg-surface-container-highest transition-colors duration-state-change self-start md:self-auto whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-lg">Back to Overview</span>
          </button>
        </section>

        {/* Search & Filter Bar */}
        <section className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by role">
            {ROLE_FILTERS.map((filter) => {
              const isSelected = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onFilterChange(filter.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border font-label text-label-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? 'bg-secondary-container text-on-secondary-container border-primary'
                      : 'bg-surface-container-high text-on-surface border-outline-variant hover:border-primary'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <label className="relative flex items-center w-full md:w-72">
            <Search
              className="w-4 h-4 absolute left-3 text-outline pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search genre or city..."
              className="w-full rounded bg-surface-container-low border border-outline-variant text-on-surface placeholder-outline pl-10 pr-9 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 p-1 text-outline hover:text-on-surface transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </label>
        </section>

        {/* Musician Discovery Grid */}
        {filteredArtists.length > 0 ? (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {filteredArtists.map((artist) => (
              <ArtistCard
                key={artist.id}
                artist={artist}
                isSignedIn={isSignedIn}
                isSaved={savedIds.includes(artist.id)}
                isPlaying={playingId === artist.id}
                existingRequest={requestsByArtistId[artist.id]}
                onToggleSave={onToggleSave}
                onTogglePreview={onTogglePreview}
                onOpenProfile={onOpenProfile}
                onCollabAction={onCollabAction}
              />
            ))}
          </section>
        ) : (
          <section className="rounded-md bg-surface-container border border-outline-variant p-12 text-center flex flex-col items-center gap-4">
            <p className="font-headline text-headline-md text-on-surface">
              No collaborators match your filters
            </p>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              Try another genre, city, or role filter to view active musicians on LinkedOut.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded bg-primary-container text-on-primary-container hover:bg-secondary-container transition-colors duration-state-change font-label text-label-lg cursor-pointer"
            >
              Reset Filters
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
