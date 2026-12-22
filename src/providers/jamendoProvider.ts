import { Album, Artist, SearchOptions, Song } from '../types/music';
import { IMusicProvider } from './musicProvider.interface';

interface JamendoTrack {
  id: string;
  name: string;
  duration: number;
  artist_name: string;
  artist_id: string;
  album_name: string;
  album_id: string;
  album_image: string;
  image: string;
  audio: string;
  audiodownload_allowed: boolean;
  releasedate: string;
}

export class JamendoMusicProvider implements IMusicProvider {
  readonly id = 'jamendo' as const;
  readonly name = 'Jamendo Licensing';
  readonly description = 'Licensed independent and Creative Commons tracks';
  readonly isAvailable = true;

  private clientId = '56d30c95';
  private baseUrl = 'https://api.jamendo.com/v3.0';

  async searchSongs(query: string, options?: SearchOptions): Promise<Song[]> {
    if (!query.trim()) return [];

    const limit = options?.limit || 20;
    const url = `${this.baseUrl}/tracks/?client_id=${this.clientId}&format=json&limit=${limit}&search=${encodeURIComponent(query)}&include=musicinfo`;

    try {
      const response = await fetch(url);
      if (!response.ok) return [];

      const data = await response.json();
      const tracks: JamendoTrack[] = data.results || [];

      return tracks.map((track) => ({
        id: `jamendo-${track.id}`,
        provider: 'jamendo',
        providerId: track.id,
        title: track.name,
        artist: track.artist_name,
        album: track.album_name || 'Single',
        artwork: track.image || track.album_image || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
        duration: track.duration,
        playbackType: 'audio',
        playbackUrl: track.audio,
        releaseDate: track.releasedate,
      }));
    } catch (error) {
      console.warn('Jamendo searchSongs error:', error);
      return [];
    }
  }

  async searchArtists(_query: string): Promise<Artist[]> {
    return [];
  }

  async searchAlbums(_query: string): Promise<Album[]> {
    return [];
  }

  async getSongDetails(id: string): Promise<Song | null> {
    const rawId = id.replace('jamendo-', '');
    const url = `${this.baseUrl}/tracks/?client_id=${this.clientId}&format=json&id=${rawId}`;

    try {
      const response = await fetch(url);
      if (!response.ok) return null;

      const data = await response.json();
      if (!data.results || data.results.length === 0) return null;

      const track = data.results[0];
      return {
        id: `jamendo-${track.id}`,
        provider: 'jamendo',
        providerId: track.id,
        title: track.name,
        artist: track.artist_name,
        album: track.album_name || 'Single',
        artwork: track.image || track.album_image,
        duration: track.duration,
        playbackType: 'audio',
        playbackUrl: track.audio,
        releaseDate: track.releasedate,
      };
    } catch {
      return null;
    }
  }

  async getArtistDetails(_id: string): Promise<Artist | null> {
    return null;
  }
}
