export type ViewRoute = 'home' | 'discover' | 'login' | 'game';

export type ArtistRole = 'producer' | 'singer' | 'rapper';

export type RoleFilter = 'all' | ArtistRole;

export interface Artist {
  id: string;
  name: string;
  initials: string;
  role: ArtistRole;
  roleLabel: string;
  location: string;
  bio: string;
  extendedBio: string;
  lookingFor: string;
  genres: string[];
  bpm: number;
  previewTitle: string;
  previewKey: string;
  avatarUrl: string;
  credits: string[];
  availability: string;
  sessionFormat: string;
  searchText: string;
}

export interface UserSession {
  email: string;
  displayName: string;
  role: string;
  city: string;
  signedInAt: string;
}

export interface CollabRequest {
  id: string;
  artistId: string;
  artistName: string;
  artistRole: string;
  projectTitle: string;
  collabType: string;
  message: string;
  bpmOrKey: string;
  createdAt: string;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'default' | 'success' | 'error';
}
