import { Album, Artist, SearchOptions, Song } from '../types/music';
import { IMusicProvider } from './musicProvider.interface';

interface ITunesTrackResult {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName?: string;
  artworkUrl100?: string;
  artworkUrl60?: string;
  previewUrl?: string;
  trackTimeMillis?: number;
  primaryGenreName?: string;
  releaseDate?: string;
  country?: string;
  trackExplicitness?: string;
}

interface ITunesArtistResult {
  artistId: number;
  artistName: string;
  primaryGenreName?: string;
  artistLinkUrl?: string;
}

interface ITunesAlbumResult {
  collectionId: number;
  collectionName: string;
  artistName: string;
  artworkUrl100?: string;
  trackCount?: number;
  releaseDate?: string;
  primaryGenreName?: string;
}

export class ITunesMusicProvider implements IMusicProvider {
  readonly id = 'itunes' as const;
  readonly name = 'Apple Music Catalog';
  readonly description = 'Official global music catalog with rich metadata and legal previews';
  readonly isAvailable = true;

  private baseUrl = 'https://itunes.apple.com';

  private getHighResArtwork(url?: string): string {
    if (!url) return 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80';
    return url.replace('100x100bb', '600x600bb').replace('60x60bb', '600x600bb');
  }

  async searchSongs(query: string, options?: SearchOptions): Promise<Song[]> {
    if (!query.trim()) return [];

    let searchQuery = query;
    if (options?.language && options.language !== 'all') {
      searchQuery = `${query} ${options.language}`;
    }

    const limit = options?.limit || 24;
    const url = `${this.baseUrl}/search?term=${encodeURIComponent(searchQuery)}&media=music&entity=song&limit=${limit}`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`iTunes API responded with status ${response.status}`);
      }

      const data = await response.json();
      const results: ITunesTrackResult[] = data.results || [];

      return results.map((item) => ({
        id: `itunes-${item.trackId}`,
        provider: 'itunes',
        providerId: String(item.trackId),
        title: item.trackName || 'Unknown Title',
        artist: item.artistName || 'Unknown Artist',
        album: item.collectionName || 'Single',
        artwork: this.getHighResArtwork(item.artworkUrl100 || item.artworkUrl60),
        duration: item.trackTimeMillis ? Math.round(item.trackTimeMillis / 1000) : 180,
        playbackType: 'audio',
        playbackUrl: item.previewUrl,
        youtubeVideoId: undefined,
        genre: item.primaryGenreName,
        releaseDate: item.releaseDate ? item.releaseDate.split('T')[0] : undefined,
        language: options?.language || 'Global',
        isExplicit: item.trackExplicitness === 'explicit',
      }));
    } catch (error) {
      console.warn('ITunes searchSongs error:', error);
      return [];
    }
  }

  async searchArtists(query: string): Promise<Artist[]> {
    if (!query.trim()) return [];

    const url = `${this.baseUrl}/search?term=${encodeURIComponent(query)}&media=music&entity=musicArtist&limit=12`;

    try {
      const response = await fetch(url);
      if (!response.ok) return [];

      const data = await response.json();
      const results: ITunesArtistResult[] = data.results || [];

      return results.map((item) => ({
        id: `itunes-artist-${item.artistId}`,
        provider: 'itunes',
        providerId: String(item.artistId),
        name: item.artistName,
        genre: item.primaryGenreName,
        artwork: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
      }));
    } catch (error) {
      console.warn('ITunes searchArtists error:', error);
      return [];
    }
  }

  async searchAlbums(query: string): Promise<Album[]> {
    if (!query.trim()) return [];

    const url = `${this.baseUrl}/search?term=${encodeURIComponent(query)}&media=music&entity=album&limit=12`;

    try {
      const response = await fetch(url);
      if (!response.ok) return [];

      const data = await response.json();
      const results: ITunesAlbumResult[] = data.results || [];

      return results.map((item) => ({
        id: `itunes-album-${item.collectionId}`,
        provider: 'itunes',
        providerId: String(item.collectionId),
        title: item.collectionName,
        artist: item.artistName,
        artwork: this.getHighResArtwork(item.artworkUrl100),
        songCount: item.trackCount,
        genre: item.primaryGenreName,
        releaseDate: item.releaseDate ? item.releaseDate.split('T')[0] : undefined,
      }));
    } catch (error) {
      console.warn('ITunes searchAlbums error:', error);
      return [];
    }
  }

  async getSongDetails(id: string): Promise<Song | null> {
    const rawId = id.replace('itunes-', '');
    const url = `${this.baseUrl}/lookup?id=${rawId}&entity=song`;

    try {
      const response = await fetch(url);
      if (!response.ok) return null;

      const data = await response.json();
      if (!data.results || data.results.length === 0) return null;

      const item: ITunesTrackResult = data.results[0];
      return {
        id: `itunes-${item.trackId}`,
        provider: 'itunes',
        providerId: String(item.trackId),
        title: item.trackName,
        artist: item.artistName,
        album: item.collectionName || 'Single',
        artwork: this.getHighResArtwork(item.artworkUrl100 || item.artworkUrl60),
        duration: item.trackTimeMillis ? Math.round(item.trackTimeMillis / 1000) : 180,
        playbackType: 'audio',
        playbackUrl: item.previewUrl,
        genre: item.primaryGenreName,
        releaseDate: item.releaseDate ? item.releaseDate.split('T')[0] : undefined,
      };
    } catch (error) {
      console.warn('ITunes getSongDetails error:', error);
      return null;
    }
  }

  async getArtistDetails(id: string): Promise<Artist | null> {
    const rawId = id.replace('itunes-artist-', '');
    const url = `${this.baseUrl}/lookup?id=${rawId}&entity=musicArtist`;

    try {
      const response = await fetch(url);
      if (!response.ok) return null;

      const data = await response.json();
      if (!data.results || data.results.length === 0) return null;

      const item: ITunesArtistResult = data.results[0];
      return {
        id: `itunes-artist-${item.artistId}`,
        provider: 'itunes',
        providerId: String(item.artistId),
        name: item.artistName,
        genre: item.primaryGenreName,
      };
    } catch (error) {
      console.warn('ITunes getArtistDetails error:', error);
      return null;
    }
  }
}
