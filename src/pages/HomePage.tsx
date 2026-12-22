import React, { useEffect, useState } from 'react';
import {
  Compass,
  Heart,
  History,
  ListMusic,
  Play,
  Radio,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { GridSkeleton } from '../components/common/SkeletonLoader';
import { SongCard } from '../components/common/SongCard';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { storageService } from '../services/storageService';
import { musicService, SUPPORTED_LANGUAGES } from '../services/unifiedMusicService';
import { Playlist, RecentlyPlayedItem, Song } from '../types/music';

interface HomePageProps {
  onSearchQuery: (query: string, language?: string) => void;
  onOpenDetails: (song: Song) => void;
  onAddToPlaylist: (song: Song) => void;
  onNavigateToLiked: () => void;
  onNavigateToLibrary: () => void;
  onOpenPlaylist: (playlist: Playlist) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onSearchQuery,
  onOpenDetails,
  onAddToPlaylist,
  onNavigateToLiked,
  onNavigateToLibrary,
  onOpenPlaylist,
}) => {
  const { user } = useAuth();
  const { playSong } = usePlayer();

  const [trendingSongs, setTrendingSongs] = useState<Song[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [languageSongs, setLanguageSongs] = useState<Song[]>([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState<RecentlyPlayedItem[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [likedCount, setLikedCount] = useState<number>(0);
  const [loadingTrending, setLoadingTrending] = useState<boolean>(true);
  const [loadingLanguage, setLoadingLanguage] = useState<boolean>(false);
  const [searchInput, setSearchInput] = useState<string>('');

  // Greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    setLoadingTrending(true);
    try {
      const [trending, rp, pl, favs] = await Promise.all([
        musicService.getTrendingSongs(),
        storageService.getRecentlyPlayed(),
        storageService.getPlaylists(),
        storageService.getFavorites(),
      ]);

      setTrendingSongs(trending);
      setRecentlyPlayed(rp);
      setPlaylists(pl);
      setLikedCount(favs.length);
    } catch (err) {
      console.warn('Home data load error:', err);
    } finally {
      setLoadingTrending(false);
    }
  };

  // Switch language discovery
  const handleSelectLanguage = async (code: string) => {
    setSelectedLanguage(code);
    if (code === 'all') {
      setLanguageSongs([]);
      return;
    }

    setLoadingLanguage(true);
    try {
      const songs = await musicService.getSongsByLanguage(code);
      setLanguageSongs(songs);
    } catch (err) {
      console.warn('Language songs error:', err);
    } finally {
      setLoadingLanguage(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearchQuery(searchInput.trim());
    }
  };

  const popularKeywords = [
    { label: 'Kesariya', query: 'Kesariya Brahmastra' },
    { label: 'Butta Bomma', query: 'Butta Bomma' },
    { label: 'Arabic Kuthu', query: 'Arabic Kuthu Beast' },
    { label: 'APT.', query: 'APT ROSE Bruno Mars' },
    { label: 'Korean Hits', query: 'kpop top hits' },
    { label: 'Telugu Hits', query: 'telugu hits' },
    { label: 'Lo-Fi Chill', query: 'lofi chill beats' },
  ];

  return (
    <div className="p-4 sm:p-8 space-y-10 pb-28 max-w-7xl mx-auto">
      {/* Hero Atmosphere Section */}
      <section className="relative overflow-hidden rounded-3xl p-6 sm:p-10 bg-gradient-to-r from-purple-950/40 via-[#101226]/80 to-indigo-950/30 border border-purple-500/15 backdrop-blur-xl shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>Discover & Stream Real Music</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-snug">
            {getGreeting()}, <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-purple-400 to-indigo-300 bg-clip-text text-transparent">
              {user?.displayName || 'Listener'}
            </span>
          </h1>

          <p className="mt-2 text-xs sm:text-sm text-zinc-300 leading-relaxed">
            Search songs across Telugu, Hindi, Tamil, Korean, English and world music with authorized playback.
          </p>

          {/* Integrated Search Bar inside Hero */}
          <form onSubmit={handleSearchSubmit} className="mt-6 flex items-center gap-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search real songs: Kesariya, Butta Bomma, APT., Arabic Kuthu..."
                className="w-full pl-10 pr-4 py-3 bg-[#0a0b14]/90 border border-white/10 rounded-2xl text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all shadow-inner"
              />
            </div>
            <button
              type="submit"
              className="py-3 px-5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs sm:text-sm rounded-2xl shadow-lg shadow-purple-600/30 transition-all flex-shrink-0 cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Quick tags */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-zinc-400 font-medium">Quick find:</span>
            {popularKeywords.map((item, idx) => (
              <button
                key={idx}
                onClick={() => onSearchQuery(item.query)}
                className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white rounded-lg text-[11px] transition-colors border border-white/5"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Access Tiles (Recently Played & Liked banner) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Liked Songs Tile */}
        <div
          onClick={onNavigateToLiked}
          className="group relative p-4 rounded-2xl bg-gradient-to-br from-rose-950/40 via-purple-950/30 to-zinc-900/60 border border-rose-500/20 hover:border-rose-500/40 transition-all cursor-pointer flex items-center justify-between shadow-lg"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-rose-600 to-purple-600 flex items-center justify-center shadow-lg shadow-rose-600/30 group-hover:scale-105 transition-transform">
              <Heart className="w-6 h-6 text-white fill-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-rose-300 transition-colors">Liked Songs</h3>
              <p className="text-xs text-zinc-400">{likedCount} favorite tracks</p>
            </div>
          </div>
          <div className="w-9 h-9 rounded-full bg-white/10 group-hover:bg-rose-500 flex items-center justify-center text-white transition-all opacity-0 group-hover:opacity-100">
            <Play className="w-4 h-4 fill-white translate-x-0.5" />
          </div>
        </div>

        {/* Playlists Tile */}
        <div
          onClick={onNavigateToLibrary}
          className="group relative p-4 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-purple-950/30 to-zinc-900/60 border border-indigo-500/20 hover:border-indigo-500/40 transition-all cursor-pointer flex items-center justify-between shadow-lg"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-600/30 group-hover:scale-105 transition-transform">
              <ListMusic className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">Your Playlists</h3>
              <p className="text-xs text-zinc-400">{playlists.length} custom playlists</p>
            </div>
          </div>
          <div className="w-9 h-9 rounded-full bg-white/10 group-hover:bg-indigo-500 flex items-center justify-center text-white transition-all opacity-0 group-hover:opacity-100">
            <Play className="w-4 h-4 fill-white translate-x-0.5" />
          </div>
        </div>

        {/* Explore World Music Tile */}
        <div
          onClick={() => onSearchQuery('world top hits')}
          className="group relative p-4 rounded-2xl bg-gradient-to-br from-purple-950/40 via-blue-950/30 to-zinc-900/60 border border-purple-500/20 hover:border-purple-500/40 transition-all cursor-pointer flex items-center justify-between shadow-lg sm:col-span-2 lg:col-span-1"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-600 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-600/30 group-hover:scale-105 transition-transform">
              <Compass className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">Global Charts</h3>
              <p className="text-xs text-zinc-400">Discover hits from 13+ languages</p>
            </div>
          </div>
          <div className="w-9 h-9 rounded-full bg-white/10 group-hover:bg-purple-500 flex items-center justify-center text-white transition-all opacity-0 group-hover:opacity-100">
            <Play className="w-4 h-4 fill-white translate-x-0.5" />
          </div>
        </div>
      </section>

      {/* Language Filter Discovery Pills */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-purple-400" />
            <span>Discover by Language</span>
          </h2>
          <span className="text-xs text-zinc-400">Multi-language search</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = selectedLanguage === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => handleSelectLanguage(lang.code)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30 border border-purple-500'
                    : 'bg-zinc-900/80 border border-white/5 text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                <span>{lang.name}</span>
                <span className="text-[10px] opacity-70">({lang.nativeName})</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Language specific songs if selected */}
      {selectedLanguage !== 'all' && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white">
              Top {SUPPORTED_LANGUAGES.find((l) => l.code === selectedLanguage)?.name} Songs
            </h3>
            <button
              onClick={() => onSearchQuery(`${selectedLanguage} hits`)}
              className="text-xs text-purple-400 hover:text-purple-300"
            >
              See all results →
            </button>
          </div>

          {loadingLanguage ? (
            <GridSkeleton count={5} />
          ) : languageSongs.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {languageSongs.map((song) => (
                <SongCard
                  key={song.id}
                  song={song}
                  onSelectDetails={onOpenDetails}
                  onAddToPlaylist={onAddToPlaylist}
                />
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-500 py-6 text-center">No songs found for this language filter.</p>
          )}
        </section>
      )}

      {/* Recently Played Section (if user has played songs) */}
      {recentlyPlayed.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-400" />
              <span>Recently Played</span>
            </h2>
            <button
              onClick={onNavigateToLibrary}
              className="text-xs text-purple-400 hover:text-purple-300"
            >
              View history →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {recentlyPlayed.slice(0, 6).map((item) => (
              <SongCard
                key={`home-rp-${item.id}`}
                song={item.song}
                onSelectDetails={onOpenDetails}
                onAddToPlaylist={onAddToPlaylist}
              />
            ))}
          </div>
        </section>
      )}

      {/* Real Trending Global Hits */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              <span>Trending & Discovered Real Music</span>
            </h2>
            <p className="text-xs text-zinc-400">Authentic multi-language tracks from authorized sources</p>
          </div>
        </div>

        {loadingTrending ? (
          <GridSkeleton count={6} />
        ) : trendingSongs.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {trendingSongs.map((song) => (
              <SongCard
                key={song.id}
                song={song}
                onSelectDetails={onOpenDetails}
                onAddToPlaylist={onAddToPlaylist}
              />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-zinc-900/40 rounded-2xl border border-white/5">
            <p className="text-xs text-zinc-400">No trending tracks available at the moment. Try a search!</p>
          </div>
        )}
      </section>

      {/* Featured User Playlists */}
      {playlists.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <ListMusic className="w-4 h-4 text-purple-400" />
              <span>Your Playlists</span>
            </h2>
            <button
              onClick={onNavigateToLibrary}
              className="text-xs text-purple-400 hover:text-purple-300"
            >
              All playlists →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {playlists.slice(0, 3).map((pl) => (
              <div
                key={pl.id}
                onClick={() => onOpenPlaylist(pl)}
                className="group p-3.5 rounded-2xl glass-card cursor-pointer flex items-center gap-3.5"
              >
                <img
                  src={pl.coverUrl || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&auto=format&fit=crop&q=80'}
                  alt={pl.name}
                  className="w-14 h-14 rounded-xl object-cover shadow group-hover:scale-105 transition-transform"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-white group-hover:text-purple-400 transition-colors truncate">
                    {pl.name}
                  </h4>
                  <p className="text-xs text-zinc-400 truncate mt-0.5">
                    {pl.songs.length} tracks • {pl.description || 'Custom collection'}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-purple-600/30 group-hover:bg-purple-600 flex items-center justify-center text-white transition-colors">
                  <Play className="w-3.5 h-3.5 fill-white translate-x-0.5" />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
