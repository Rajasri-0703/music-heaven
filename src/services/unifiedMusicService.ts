import { ITunesMusicProvider } from '../providers/itunesProvider';
import { JamendoMusicProvider } from '../providers/jamendoProvider';
import { IMusicProvider } from '../providers/musicProvider.interface';
import { YouTubeMusicProvider } from '../providers/youtubeProvider';
import { LanguageOption, MusicProviderType, SearchOptions, SearchResult, Song } from '../types/music';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'all', name: 'All Languages', nativeName: 'Global', featuredQuery: 'top hits' },
  { code: 'telugu', name: 'Telugu', nativeName: 'తెలుగు', featuredQuery: 'telugu hits' },
  { code: 'hindi', name: 'Hindi', nativeName: 'हिन्दी', featuredQuery: 'bollywood top hits' },
  { code: 'tamil', name: 'Tamil', nativeName: 'தமிழ்', featuredQuery: 'tamil hits anirudh' },
  { code: 'korean', name: 'Korean', nativeName: '한국어', featuredQuery: 'kpop top hits' },
  { code: 'japanese', name: 'Japanese', nativeName: '日本語', featuredQuery: 'jpop anime hits' },
  { code: 'english', name: 'English', nativeName: 'English', featuredQuery: 'pop hits' },
  { code: 'punjabi', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', featuredQuery: 'punjabi hits' },
  { code: 'kannada', name: 'Kannada', nativeName: 'ಕನ್ನಡ', featuredQuery: 'kannada songs' },
  { code: 'malayalam', name: 'Malayalam', nativeName: 'മലയാളം', featuredQuery: 'malayalam hits' },
  { code: 'spanish', name: 'Spanish', nativeName: 'Español', featuredQuery: 'latin pop hits' },
  { code: 'arabic', name: 'Arabic', nativeName: 'العربية', featuredQuery: 'arabic pop' },
  { code: 'french', name: 'French', nativeName: 'Français', featuredQuery: 'french hits' },
];

export class UnifiedMusicService {
  private itunesProvider = new ITunesMusicProvider();
  private youtubeProvider = new YouTubeMusicProvider();
  private jamendoProvider = new JamendoMusicProvider();

  private searchCache = new Map<string, { result: SearchResult; expiresAt: number }>();
  private readonly CACHE_TTL_MS = 1000 * 60 * 5;

  getProvider(type: MusicProviderType): IMusicProvider {
    switch (type) {
      case 'youtube':
        return this.youtubeProvider;
      case 'jamendo':
        return this.jamendoProvider;
      case 'itunes':
      default:
        return this.itunesProvider;
    }
  }

  async search(query: string, options?: SearchOptions): Promise<SearchResult> {
    const trimmed = query.trim();
    if (!trimmed) {
      return { songs: [], artists: [], albums: [], total: 0, query: '', provider: 'none' };
    }

    const cacheKey = `${trimmed}_${options?.language || 'all'}_${options?.entity || 'all'}_${options?.provider || 'all'}`;
    const cached = this.searchCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.result;
    }

    try {
      let songs: Song[] = [];
      let artists = await this.itunesProvider.searchArtists(trimmed);
      let albums = await this.itunesProvider.searchAlbums(trimmed);

      if (options?.provider === 'jamendo') {
        songs = await this.jamendoProvider.searchSongs(trimmed, options);
      } else if (options?.provider === 'youtube') {
        songs = await this.youtubeProvider.searchSongs(trimmed, options);
      } else {
        const itunesSongs = await this.itunesProvider.searchSongs(trimmed, options);
        const youtubeSongs = await this.youtubeProvider.searchSongs(trimmed, options);

        const songMap = new Map<string, Song>();
        youtubeSongs.forEach((s) => songMap.set(s.id, s));

        for (const song of itunesSongs) {
          const matchedYtId = await this.youtubeProvider.resolveVideoId(song.title, song.artist);
          if (matchedYtId) {
            song.youtubeVideoId = matchedYtId;
          }
          songMap.set(song.id, song);
        }

        songs = Array.from(songMap.values());
      }

      const searchResult: SearchResult = {
        songs,
        artists: options?.entity === 'song' ? [] : artists,
        albums: options?.entity === 'song' ? [] : albums,
        total: songs.length + artists.length + albums.length,
        query: trimmed,
        provider: options?.provider || 'Multi-Provider (Apple + YouTube)',
      };

      this.searchCache.set(cacheKey, {
        result: searchResult,
        expiresAt: Date.now() + this.CACHE_TTL_MS,
      });

      return searchResult;
    } catch (err) {
      console.error('Unified search error:', err);
      return { songs: [], artists: [], albums: [], total: 0, query: trimmed, provider: 'error' };
    }
  }

  async getSongDetails(id: string): Promise<Song | null> {
    if (id.startsWith('itunes-')) {
      const song = await this.itunesProvider.getSongDetails(id);
      if (song) {
        const ytId = await this.youtubeProvider.resolveVideoId(song.title, song.artist);
        if (ytId) song.youtubeVideoId = ytId;
      }
      return song;
    } else if (id.startsWith('youtube-')) {
      return this.youtubeProvider.getSongDetails(id);
    } else if (id.startsWith('jamendo-')) {
      return this.jamendoProvider.getSongDetails(id);
    }
    return null;
  }

  async getTrendingSongs(): Promise<Song[]> {
    const defaultHits = [
      { q: 'Kesariya Brahmastra', lang: 'hindi' },
      { q: 'Butta Bomma Ala Vaikunthapurramuloo', lang: 'telugu' },
      { q: 'Arabic Kuthu Beast', lang: 'tamil' },
      { q: 'APT ROSE Bruno Mars', lang: 'english' },
      { q: 'Seven Jungkook', lang: 'korean' },
      { q: 'Blinding Lights Weeknd', lang: 'english' },
      { q: 'Idol Yoasobi', lang: 'japanese' },
      { q: 'Tum Hi Ho Aashiqui 2', lang: 'hindi' },
      { q: 'Ramuloo Ramulaa', lang: 'telugu' },
      { q: 'Hukum Anirudh Jailer', lang: 'tamil' },
      { q: 'Dynamite BTS', lang: 'korean' },
      { q: 'Chaleya Jawan', lang: 'hindi' },
    ];

    const cached = this.searchCache.get('home_trending_songs');
    if (cached && Date.now() < cached.expiresAt) {
      return cached.result.songs;
    }

    try {
      const promises = defaultHits.slice(0, 8).map(async (item) => {
        const res = await this.search(item.q, { limit: 1 });
        return res.songs[0];
      });

      const songs = (await Promise.all(promises)).filter((s): s is Song => Boolean(s));

      this.searchCache.set('home_trending_songs', {
        result: { songs, artists: [], albums: [], total: songs.length, query: 'trending', provider: 'all' },
        expiresAt: Date.now() + 1000 * 60 * 15,
      });

      return songs;
    } catch {
      return [];
    }
  }

  async getSongsByLanguage(languageCode: string): Promise<Song[]> {
    const lang = SUPPORTED_LANGUAGES.find((l) => l.code === languageCode);
    const query = lang ? lang.featuredQuery : 'top hits';
    const res = await this.search(query, { language: languageCode, limit: 10 });
    return res.songs;
  }
}

export const musicService = new UnifiedMusicService();
