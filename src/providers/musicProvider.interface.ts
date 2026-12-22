import { Album, Artist, MusicProviderType, SearchOptions, Song } from '../types/music';

export interface IMusicProvider {
  readonly id: MusicProviderType;
  readonly name: string;
  readonly description: string;
  readonly isAvailable: boolean;

  searchSongs(query: string, options?: SearchOptions): Promise<Song[]>;
  searchArtists(query: string): Promise<Artist[]>;
  searchAlbums(query: string): Promise<Album[]>;
  getSongDetails(id: string): Promise<Song | null>;
  getArtistDetails(id: string): Promise<Artist | null>;
}
