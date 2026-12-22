export type MusicProviderType = 'itunes' | 'youtube' | 'jamendo';

export interface Song {
  id: string; // Unique string identifier, e.g. "itunes-1440857781"
  provider: MusicProviderType;
  providerId: string;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  duration: number; // in seconds
  playbackType: 'audio' | 'youtube_embed';
  playbackUrl?: string; // Authorized audio preview or stream URL
  youtubeVideoId?: string; // YouTube Video ID for official IFrame player
  releaseDate?: string;
  genre?: string;
  language?: string;
  isExplicit?: boolean;
}

export interface Artist {
  id: string;
  provider: MusicProviderType;
  providerId: string;
  name: string;
  genre?: string;
  artwork?: string;
  songCount?: number;
}

export interface Album {
  id: string;
  provider: MusicProviderType;
  providerId: string;
  title: string;
  artist: string;
  artwork: string;
  songCount?: number;
  releaseDate?: string;
  genre?: string;
}

export interface Playlist {
  id: string;
  userId: string;
  name: string;
  description?: string;
  coverUrl?: string;
  songs: Song[];
  createdAt: string;
  updatedAt: string;
}

export interface FavoriteSong {
  id: string;
  userId: string;
  song: Song;
  createdAt: string;
}

export interface RecentlyPlayedItem {
  id: string;
  userId: string;
  song: Song;
  playedAt: string;
}

export interface SearchHistoryItem {
  id: string;
  query: string;
  language?: string;
  timestamp: number;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  preferredLanguages: string[];
  createdAt: string;
}

export interface SearchOptions {
  language?: string;
  entity?: 'all' | 'song' | 'artist' | 'album';
  limit?: number;
  provider?: MusicProviderType;
}

export interface SearchResult {
  songs: Song[];
  artists: Artist[];
  albums: Album[];
  total: number;
  query: string;
  provider: string;
}

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  featuredQuery: string;
}
