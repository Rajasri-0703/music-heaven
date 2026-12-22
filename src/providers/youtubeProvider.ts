import { Album, Artist, SearchOptions, Song } from '../types/music';
import { IMusicProvider } from './musicProvider.interface';

const VERIFIED_YOUTUBE_MAP: Record<string, { videoId: string; title: string; artist: string; artwork: string; duration: number }> = {
  'kesariya': {
    videoId: 'BddP6PYo2gs',
    title: 'Kesariya (From "Brahmastra")',
    artist: 'Pritam, Arijit Singh & Amitabh Bhattacharya',
    artwork: 'https://i.ytimg.com/vi/BddP6PYo2gs/hqdefault.jpg',
    duration: 268,
  },
  'butta bomma': {
    videoId: '2mDCVzruYzQ',
    title: 'ButtaBomma (From "Ala Vaikunthapurramuloo")',
    artist: 'Armaan Malik & Thaman S',
    artwork: 'https://i.ytimg.com/vi/2mDCVzruYzQ/hqdefault.jpg',
    duration: 198,
  },
  'arabic kuthu': {
    videoId: 'KUN5Uf9mObQ',
    title: 'Arabic Kuthu - Halamithi Habibo (From "Beast")',
    artist: 'Anirudh Ravichander, Jonita Gandhi',
    artwork: 'https://i.ytimg.com/vi/KUN5Uf9mObQ/hqdefault.jpg',
    duration: 280,
  },
  'apt': {
    videoId: 'ekr2nIex040',
    title: 'APT.',
    artist: 'ROSÉ & Bruno Mars',
    artwork: 'https://i.ytimg.com/vi/ekr2nIex040/hqdefault.jpg',
    duration: 173,
  },
  'tum hi ho': {
    videoId: 'IJq0yyWug1k',
    title: 'Tum Hi Ho (From "Aashiqui 2")',
    artist: 'Arijit Singh & Mithoon',
    artwork: 'https://i.ytimg.com/vi/IJq0yyWug1k/hqdefault.jpg',
    duration: 262,
  },
  'chaleya': {
    videoId: 'VAdGW7QDJUI',
    title: 'Chaleya (From "Jawan")',
    artist: 'Anirudh Ravichander, Arijit Singh, Shilpa Rao',
    artwork: 'https://i.ytimg.com/vi/VAdGW7QDJUI/hqdefault.jpg',
    duration: 200,
  },
  'ramuloo ramulaa': {
    videoId: 'qTyPgmmsXng',
    title: 'Ramuloo Ramulaa (From "Ala Vaikunthapurramuloo")',
    artist: 'Anurag Kulkarni, Mangli & Thaman S',
    artwork: 'https://i.ytimg.com/vi/qTyPgmmsXng/hqdefault.jpg',
    duration: 254,
  },
  'hukum': {
    videoId: '1F3HM6353Qc',
    title: 'Hukum - Thalaivar Alappara (From "Jailer")',
    artist: 'Anirudh Ravichander & Super Subu',
    artwork: 'https://i.ytimg.com/vi/1F3HM6353Qc/hqdefault.jpg',
    duration: 206,
  },
  'blinding lights': {
    videoId: '4NRXx6U8ABQ',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    artwork: 'https://i.ytimg.com/vi/4NRXx6U8ABQ/hqdefault.jpg',
    duration: 200,
  },
  'dynamite': {
    videoId: 'gdZLi9oWNZg',
    title: 'Dynamite',
    artist: 'BTS',
    artwork: 'https://i.ytimg.com/vi/gdZLi9oWNZg/hqdefault.jpg',
    duration: 224,
  },
  'seven': {
    videoId: 'QU9c0053UAU',
    title: 'Seven (feat. Latto)',
    artist: 'Jung Kook & Latto',
    artwork: 'https://i.ytimg.com/vi/QU9c0053UAU/hqdefault.jpg',
    duration: 184,
  },
  'idol': {
    videoId: 'ZRtdQ81jPUQ',
    title: 'Idol (アイドル)',
    artist: 'YOASOBI',
    artwork: 'https://i.ytimg.com/vi/ZRtdQ81jPUQ/hqdefault.jpg',
    duration: 223,
  },
  'shinunoga e-wa': {
    videoId: 'dFfv4r_rZ_Q',
    title: 'Shinunoga E-Wa (死ぬのがいいわ)',
    artist: 'Fujii Kaze',
    artwork: 'https://i.ytimg.com/vi/dFfv4r_rZ_Q/hqdefault.jpg',
    duration: 185,
  }
};

export class YouTubeMusicProvider implements IMusicProvider {
  readonly id = 'youtube' as const;
  readonly name = 'YouTube Official Player';
  readonly description = 'Authorized full music video and audio streaming via official YouTube IFrame embed';
  readonly isAvailable = true;

  private apiKey = typeof process !== 'undefined' ? (process.env?.YOUTUBE_API_KEY || '') : '';

  async resolveVideoId(title: string, artist: string): Promise<string | undefined> {
    const cleanTitle = title.toLowerCase().trim();

    for (const [key, value] of Object.entries(VERIFIED_YOUTUBE_MAP)) {
      if (cleanTitle.includes(key) || key.includes(cleanTitle)) {
        return value.videoId;
      }
    }

    if (this.apiKey) {
      try {
        const query = `${title} ${artist} official audio`;
        const res = await fetch(
          `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&maxResults=1&q=${encodeURIComponent(query)}&key=${this.apiKey}`
        );
        if (res.ok) {
          const data = await res.json();
          if (data.items && data.items.length > 0) {
            return data.items[0].id?.videoId;
          }
        }
      } catch (err) {
        console.warn('YouTube API resolve failed:', err);
      }
    }

    return undefined;
  }

  async searchSongs(query: string, options?: SearchOptions): Promise<Song[]> {
    const qLower = query.toLowerCase().trim();

    const directMatches: Song[] = [];
    for (const [key, item] of Object.entries(VERIFIED_YOUTUBE_MAP)) {
      if (qLower.includes(key) || key.includes(qLower) || item.title.toLowerCase().includes(qLower) || item.artist.toLowerCase().includes(qLower)) {
        directMatches.push({
          id: `youtube-${item.videoId}`,
          provider: 'youtube',
          providerId: item.videoId,
          title: item.title,
          artist: item.artist,
          album: 'Official Release',
          artwork: item.artwork,
          duration: item.duration,
          playbackType: 'youtube_embed',
          youtubeVideoId: item.videoId,
          language: options?.language || 'Global',
        });
      }
    }

    if (this.apiKey) {
      try {
        let fullQuery = query;
        if (options?.language && options.language !== 'all') {
          fullQuery = `${query} ${options.language} song`;
        }
        const limit = options?.limit || 12;
        const res = await fetch(
          `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&maxResults=${limit}&q=${encodeURIComponent(fullQuery)}&key=${this.apiKey}`
        );

        if (res.ok) {
          const data = await res.json();
          const apiSongs: Song[] = (data.items || []).map((item: any) => ({
            id: `youtube-${item.id.videoId}`,
            provider: 'youtube',
            providerId: item.id.videoId,
            title: item.snippet.title,
            artist: item.snippet.channelTitle,
            album: 'YouTube Music Official',
            artwork: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url,
            duration: 210,
            playbackType: 'youtube_embed',
            youtubeVideoId: item.id.videoId,
            releaseDate: item.snippet.publishedAt?.split('T')[0],
          }));

          return [...directMatches, ...apiSongs.filter((s) => !directMatches.some((dm) => dm.youtubeVideoId === s.youtubeVideoId))];
        }
      } catch (e) {
        console.warn('YouTube search API error:', e);
      }
    }

    return directMatches;
  }

  async searchArtists(_query: string): Promise<Artist[]> {
    return [];
  }

  async searchAlbums(_query: string): Promise<Album[]> {
    return [];
  }

  async getSongDetails(id: string): Promise<Song | null> {
    const videoId = id.replace('youtube-', '');
    for (const item of Object.values(VERIFIED_YOUTUBE_MAP)) {
      if (item.videoId === videoId) {
        return {
          id: `youtube-${item.videoId}`,
          provider: 'youtube',
          providerId: item.videoId,
          title: item.title,
          artist: item.artist,
          album: 'Official Release',
          artwork: item.artwork,
          duration: item.duration,
          playbackType: 'youtube_embed',
          youtubeVideoId: item.videoId,
        };
      }
    }

    return {
      id: `youtube-${videoId}`,
      provider: 'youtube',
      providerId: videoId,
      title: 'YouTube Track',
      artist: 'Official Music Video',
      album: 'YouTube',
      artwork: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      duration: 200,
      playbackType: 'youtube_embed',
      youtubeVideoId: videoId,
    };
  }

  async getArtistDetails(_id: string): Promise<Artist | null> {
    return null;
  }
}
