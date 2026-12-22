import { FavoriteSong, Playlist, RecentlyPlayedItem, SearchHistoryItem, Song, UserProfile } from '../types/music';
import { isSupabaseConfigured, supabase } from './supabaseClient';

const STORAGE_KEYS = {
  USER_PROFILE: 'tunefree_user_profile',
  FAVORITES: 'tunefree_favorites',
  PLAYLISTS: 'tunefree_playlists',
  RECENTLY_PLAYED: 'tunefree_recently_played',
  SEARCH_HISTORY: 'tunefree_search_history',
};

const DEFAULT_USER: UserProfile = {
  id: 'guest-user-001',
  email: 'listener@tunefree.app',
  displayName: 'Music Lover',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  preferredLanguages: ['all', 'english', 'hindi', 'telugu', 'tamil', 'korean'],
  createdAt: new Date().toISOString(),
};

const DEFAULT_PLAYLISTS: Playlist[] = [
  {
    id: 'playlist-favorites-01',
    userId: 'guest-user-001',
    name: 'Top Global Picks',
    description: 'Fresh hits and global chartbusters across languages',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
    songs: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

class StorageService {
  getUserProfile(): UserProfile {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Error reading profile from localStorage:', e);
    }
    this.saveUserProfile(DEFAULT_USER);
    return DEFAULT_USER;
  }

  saveUserProfile(profile: UserProfile): void {
    try {
      localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
    } catch (e) {
      console.warn('Error saving profile:', e);
    }
  }

  async getFavorites(): Promise<Song[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('favorites')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) {
          return data.map((item) => ({
            id: item.song_id,
            provider: item.provider,
            providerId: item.song_id,
            title: item.title,
            artist: item.artist,
            album: item.album || 'Single',
            artwork: item.artwork || '',
            duration: item.duration || 180,
            playbackType: item.playback_type || 'audio',
            playbackUrl: item.playback_url,
            youtubeVideoId: item.youtube_video_id,
          }));
        }
      } catch (err) {
        console.warn('Supabase getFavorites fallback:', err);
      }
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  async toggleFavorite(song: Song): Promise<boolean> {
    const favorites = await this.getFavorites();
    const exists = favorites.some((s) => s.id === song.id);

    if (exists) {
      if (isSupabaseConfigured && supabase) {
        try {
          await supabase.from('favorites').delete().eq('song_id', song.id);
        } catch (e) {
          console.warn('Supabase delete favorite error:', e);
        }
      }
      const updated = favorites.filter((s) => s.id !== song.id);
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
      return false;
    } else {
      if (isSupabaseConfigured && supabase) {
        try {
          const user = (await supabase.auth.getUser()).data.user;
          if (user) {
            await supabase.from('favorites').insert({
              user_id: user.id,
              song_id: song.id,
              provider: song.provider,
              title: song.title,
              artist: song.artist,
              album: song.album,
              artwork: song.artwork,
              duration: song.duration,
              playback_type: song.playbackType,
              playback_url: song.playbackUrl,
              youtube_video_id: song.youtubeVideoId,
            });
          }
        } catch (e) {
          console.warn('Supabase insert favorite error:', e);
        }
      }
      const updated = [song, ...favorites];
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
      return true;
    }
  }

  async isFavorite(songId: string): Promise<boolean> {
    const favorites = await this.getFavorites();
    return favorites.some((s) => s.id === songId);
  }

  async getRecentlyPlayed(): Promise<RecentlyPlayedItem[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('recently_played')
          .select('*')
          .order('played_at', { ascending: false })
          .limit(30);

        if (!error && data) {
          return data.map((item) => ({
            id: item.id,
            userId: item.user_id,
            playedAt: item.played_at,
            song: {
              id: item.song_id,
              provider: item.provider,
              providerId: item.song_id,
              title: item.title,
              artist: item.artist,
              album: item.album || 'Single',
              artwork: item.artwork || '',
              duration: item.duration || 180,
              playbackType: item.playback_type || 'audio',
              playbackUrl: item.playback_url,
              youtubeVideoId: item.youtube_video_id,
            },
          }));
        }
      } catch (e) {
        console.warn('Supabase recently_played fetch error:', e);
      }
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEYS.RECENTLY_PLAYED);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  async addRecentlyPlayed(song: Song): Promise<void> {
    const user = this.getUserProfile();
    const item: RecentlyPlayedItem = {
      id: `rp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: user.id,
      song,
      playedAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const authUser = (await supabase.auth.getUser()).data.user;
        if (authUser) {
          await supabase.from('recently_played').insert({
            user_id: authUser.id,
            song_id: song.id,
            provider: song.provider,
            title: song.title,
            artist: song.artist,
            album: song.album,
            artwork: song.artwork,
            duration: song.duration,
            playback_type: song.playbackType,
            playback_url: song.playbackUrl,
            youtube_video_id: song.youtubeVideoId,
          });
        }
      } catch (e) {
        console.warn('Supabase add recently played error:', e);
      }
    }

    try {
      const existing = await this.getRecentlyPlayed();
      const filtered = existing.filter((rp) => rp.song.id !== song.id);
      const updated = [item, ...filtered].slice(0, 40);
      localStorage.setItem(STORAGE_KEYS.RECENTLY_PLAYED, JSON.stringify(updated));
    } catch (e) {
      console.warn('Error saving recently played:', e);
    }
  }

  async clearRecentlyPlayed(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('recently_played').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      } catch (e) {
        console.warn('Supabase clear error:', e);
      }
    }
    localStorage.removeItem(STORAGE_KEYS.RECENTLY_PLAYED);
  }

  async getPlaylists(): Promise<Playlist[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: pData } = await supabase.from('playlists').select('*, playlist_songs(*)');
        if (pData && pData.length > 0) {
          return pData.map((p) => ({
            id: p.id,
            userId: p.user_id,
            name: p.name,
            description: p.description,
            coverUrl: p.cover_url,
            createdAt: p.created_at,
            updatedAt: p.updated_at,
            songs: (p.playlist_songs || [])
              .sort((a: any, b: any) => (a.position || 0) - (b.position || 0))
              .map((ps: any) => ({
                id: ps.song_id,
                provider: ps.provider,
                providerId: ps.song_id,
                title: ps.title,
                artist: ps.artist,
                album: ps.album,
                artwork: ps.artwork,
                duration: ps.duration,
                playbackType: ps.playback_type,
                playbackUrl: ps.playback_url,
                youtubeVideoId: ps.youtube_video_id,
              })),
          }));
        }
      } catch (e) {
        console.warn('Supabase getPlaylists fallback:', e);
      }
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PLAYLISTS);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.warn('Error reading playlists:', e);
    }

    localStorage.setItem(STORAGE_KEYS.PLAYLISTS, JSON.stringify(DEFAULT_PLAYLISTS));
    return DEFAULT_PLAYLISTS;
  }

  async createPlaylist(name: string, description?: string, coverUrl?: string): Promise<Playlist> {
    const user = this.getUserProfile();
    const newPlaylist: Playlist = {
      id: `playlist-${Date.now()}`,
      userId: user.id,
      name,
      description: description || '',
      coverUrl: coverUrl || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
      songs: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const authUser = (await supabase.auth.getUser()).data.user;
        if (authUser) {
          const { data } = await supabase
            .from('playlists')
            .insert({
              user_id: authUser.id,
              name,
              description,
              cover_url: newPlaylist.coverUrl,
            })
            .select()
            .single();
          if (data) newPlaylist.id = data.id;
        }
      } catch (e) {
        console.warn('Supabase createPlaylist error:', e);
      }
    }

    const playlists = await this.getPlaylists();
    const updated = [newPlaylist, ...playlists];
    localStorage.setItem(STORAGE_KEYS.PLAYLISTS, JSON.stringify(updated));
    return newPlaylist;
  }

  async addSongToPlaylist(playlistId: string, song: Song): Promise<boolean> {
    const playlists = await this.getPlaylists();
    const pIndex = playlists.findIndex((p) => p.id === playlistId);
    if (pIndex === -1) return false;

    const playlist = playlists[pIndex];
    if (playlist.songs.some((s) => s.id === song.id)) {
      return false;
    }

    playlist.songs.push(song);
    playlist.updatedAt = new Date().toISOString();
    if (!playlist.coverUrl || playlist.coverUrl.includes('unsplash')) {
      playlist.coverUrl = song.artwork;
    }

    playlists[pIndex] = playlist;
    localStorage.setItem(STORAGE_KEYS.PLAYLISTS, JSON.stringify(playlists));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('playlist_songs').insert({
          playlist_id: playlistId,
          song_id: song.id,
          provider: song.provider,
          title: song.title,
          artist: song.artist,
          album: song.album,
          artwork: song.artwork,
          duration: song.duration,
          playback_type: song.playbackType,
          playback_url: song.playbackUrl,
          youtube_video_id: song.youtubeVideoId,
          position: playlist.songs.length - 1,
        });
      } catch (e) {
        console.warn('Supabase add song error:', e);
      }
    }

    return true;
  }

  async removeSongFromPlaylist(playlistId: string, songId: string): Promise<void> {
    const playlists = await this.getPlaylists();
    const pIndex = playlists.findIndex((p) => p.id === playlistId);
    if (pIndex === -1) return;

    playlists[pIndex].songs = playlists[pIndex].songs.filter((s) => s.id !== songId);
    playlists[pIndex].updatedAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.PLAYLISTS, JSON.stringify(playlists));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('playlist_songs').delete().eq('playlist_id', playlistId).eq('song_id', songId);
      } catch (e) {
        console.warn('Supabase remove song error:', e);
      }
    }
  }

  async deletePlaylist(playlistId: string): Promise<void> {
    const playlists = await this.getPlaylists();
    const updated = playlists.filter((p) => p.id !== playlistId);
    localStorage.setItem(STORAGE_KEYS.PLAYLISTS, JSON.stringify(updated));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('playlists').delete().eq('id', playlistId);
      } catch (e) {
        console.warn('Supabase delete playlist error:', e);
      }
    }
  }

  getSearchHistory(): SearchHistoryItem[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  addSearchHistory(query: string, language?: string): void {
    if (!query.trim()) return;
    try {
      const existing = this.getSearchHistory().filter((item) => item.query.toLowerCase() !== query.toLowerCase());
      const newItem: SearchHistoryItem = {
        id: `sh-${Date.now()}`,
        query: query.trim(),
        language,
        timestamp: Date.now(),
      };
      const updated = [newItem, ...existing].slice(0, 15);
      localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Error saving search history:', e);
    }
  }

  clearSearchHistory(): void {
    localStorage.removeItem(STORAGE_KEYS.SEARCH_HISTORY);
  }
}

export const storageService = new StorageService();
