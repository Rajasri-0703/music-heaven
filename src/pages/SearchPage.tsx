import React, { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Disc3,
  Globe2,
  Grid,
  List,
  Mic,
  Music2,
  Radio,
  Search,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { GridSkeleton, RowSkeleton } from '../components/common/SkeletonLoader';
import { SongCard } from '../components/common/SongCard';
import { SongRow } from '../components/common/SongRow';
import { storageService } from '../services/storageService';
import { musicService, SUPPORTED_LANGUAGES } from '../services/unifiedMusicService';
import { Album, Artist, MusicProviderType, SearchHistoryItem, Song } from '../types/music';

interface SearchPageProps {
  initialQuery?: string;
  onOpenDetails: (song: Song) => void;
  onAddToPlaylist: (song: Song) => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({
  initialQuery = '',
  onOpenDetails,
  onAddToPlaylist,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [entityFilter, setEntityFilter] = useState<'all' | 'song' | 'artist' | 'album'>('all');
  const [selectedProvider, setSelectedProvider] = useState<MusicProviderType | 'all'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [songs, setSongs] = useState<Song[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [recentSearches, setRecentSearches] = useState<SearchHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setRecentSearches(storageService.getSearchHistory());
    if (initialQuery) {
      setQuery(initialQuery);
      performSearch(initialQuery, selectedLanguage, selectedProvider);
    }
  }, [initialQuery]);

  const performSearch = async (
    searchQuery: string,
    language: string,
    provider: MusicProviderType | 'all'
  ) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSongs([]);
      setArtists([]);
      setAlbums([]);
      setHasSearched(false);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setHasSearched(true);

    try {
      const result = await musicService.search(trimmed, {
        language: language === 'all' ? undefined : language,
        provider: provider === 'all' ? undefined : provider,
        entity: entityFilter,
        limit: 30,
      });

      setSongs(result.songs);
      setArtists(result.artists);
      setAlbums(result.albums);

      // Record to search history
      storageService.addSearchHistory(trimmed, language);
      setRecentSearches(storageService.getSearchHistory());
    } catch (err: any) {
      console.error('Search failure:', err);
      setErrorMsg('Failed to fetch search results. Please check your network and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(() => {
      performSearch(val, selectedLanguage, selectedProvider);
    }, 450);
  };

  const handleClearQuery = () => {
    setQuery('');
    setSongs([]);
    setArtists([]);
    setAlbums([]);
    setHasSearched(false);
  };

  const handleSelectRecent = (recentQuery: string) => {
    setQuery(recentQuery);
    performSearch(recentQuery, selectedLanguage, selectedProvider);
  };

  const handleClearHistory = () => {
    storageService.clearSearchHistory();
    setRecentSearches([]);
  };

  const handleLanguageChange = (langCode: string) => {
    setSelectedLanguage(langCode);
    if (query.trim()) {
      performSearch(query, langCode, selectedProvider);
    }
  };

  const handleProviderChange = (prov: MusicProviderType | 'all') => {
    setSelectedProvider(prov);
    if (query.trim()) {
      performSearch(query, selectedLanguage, prov);
    }
  };

  const quickSearchPrompts = [
    'Kesariya',
    'Butta Bomma',
    'Arabic Kuthu',
    'APT.',
    'Taylor Swift',
    'BTS',
    'Arijit Singh',
    'Anirudh Ravichander',
    'Thaman S',
    'Armaan Malik',
    'Yoasobi',
    'Bad Bunny',
  ];

  return (
    <div className="p-4 sm:p-8 space-y-6 pb-28 max-w-7xl mx-auto">
      {/* Search Header & Inputs */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={handleInputChange}
              placeholder="Search real songs, artists, albums in any language..."
              className="w-full pl-12 pr-10 py-3.5 bg-zinc-900/90 border border-white/10 rounded-2xl text-sm sm:text-base text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all shadow-inner"
              autoFocus
            />
            {query && (
              <button
                onClick={handleClearQuery}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* View mode toggle (Grid vs List) */}
          <div className="flex items-center gap-1 bg-zinc-900/70 border border-white/5 p-1 rounded-xl self-end sm:self-auto">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-purple-600 text-white shadow' : 'text-zinc-400 hover:text-white'
              }`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-purple-600 text-white shadow' : 'text-zinc-400 hover:text-white'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Badges & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {/* Entity Filter Buttons (All, Songs, Artists, Albums) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              onClick={() => setEntityFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                entityFilter === 'all'
                  ? 'bg-purple-600 text-white shadow'
                  : 'bg-zinc-900/80 text-zinc-400 hover:text-white border border-white/5'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setEntityFilter('song')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
                entityFilter === 'song'
                  ? 'bg-purple-600 text-white shadow'
                  : 'bg-zinc-900/80 text-zinc-400 hover:text-white border border-white/5'
              }`}
            >
              <Music2 className="w-3.5 h-3.5" />
              <span>Songs</span>
            </button>
            <button
              onClick={() => setEntityFilter('artist')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
                entityFilter === 'artist'
                  ? 'bg-purple-600 text-white shadow'
                  : 'bg-zinc-900/80 text-zinc-400 hover:text-white border border-white/5'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Artists</span>
            </button>
            <button
              onClick={() => setEntityFilter('album')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
                entityFilter === 'album'
                  ? 'bg-purple-600 text-white shadow'
                  : 'bg-zinc-900/80 text-zinc-400 hover:text-white border border-white/5'
              }`}
            >
              <Disc3 className="w-3.5 h-3.5" />
              <span>Albums</span>
            </button>
          </div>

          {/* Provider Selector */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-zinc-500 hidden sm:inline">Provider:</span>
            <select
              value={selectedProvider}
              onChange={(e) => handleProviderChange(e.target.value as any)}
              className="px-3 py-1.5 bg-zinc-900/90 border border-white/10 rounded-xl text-xs text-zinc-300 focus:outline-none focus:border-purple-500"
            >
              <option value="all">Unified (Apple + YouTube)</option>
              <option value="itunes">Apple Music Catalog</option>
              <option value="youtube">YouTube Official Player</option>
              <option value="jamendo">Jamendo Licensed</option>
            </select>
          </div>
        </div>

        {/* Language Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <span className="text-xs text-zinc-500 flex items-center gap-1 flex-shrink-0">
            <Globe2 className="w-3.5 h-3.5" /> Language:
          </span>
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = selectedLanguage === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'bg-purple-600/40 text-purple-200 border border-purple-500/50 font-semibold'
                    : 'bg-zinc-900/60 text-zinc-400 hover:text-white border border-white/5'
                }`}
              >
                {lang.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Results or Initial / Empty State */}
      {isLoading ? (
        <div className="mt-8">
          <p className="text-xs text-zinc-400 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-ping" />
            Searching authorized music catalogs for "{query}"...
          </p>
          {viewMode === 'grid' ? (
            <GridSkeleton count={12} />
          ) : (
            <div className="space-y-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <RowSkeleton key={i} />
              ))}
            </div>
          )}
        </div>
      ) : errorMsg ? (
        <div className="mt-12 p-8 text-center bg-red-950/20 border border-red-500/30 rounded-2xl max-w-md mx-auto">
          <p className="text-sm text-red-300">{errorMsg}</p>
          <button
            onClick={() => performSearch(query, selectedLanguage, selectedProvider)}
            className="mt-4 px-4 py-2 bg-red-600/80 hover:bg-red-500 text-white rounded-xl text-xs font-medium"
          >
            Retry Search
          </button>
        </div>
      ) : hasSearched ? (
        <div className="space-y-8">
          {/* Song Results */}
          {songs.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Music2 className="w-4 h-4 text-purple-400" />
                  <span>Songs</span>
                  <span className="text-xs font-normal text-zinc-500">({songs.length} real results)</span>
                </h3>
              </div>

              {viewMode === 'grid' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {songs.map((song) => (
                    <SongCard
                      key={song.id}
                      song={song}
                      onSelectDetails={onOpenDetails}
                      onAddToPlaylist={onAddToPlaylist}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-1 bg-zinc-900/40 border border-white/5 rounded-2xl p-2">
                  {songs.map((song, idx) => (
                    <SongRow
                      key={song.id}
                      song={song}
                      index={idx}
                      onSelectDetails={onOpenDetails}
                      onAddToPlaylist={onAddToPlaylist}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Artist Results */}
          {artists.length > 0 && entityFilter !== 'song' && (
            <section>
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <User className="w-4 h-4 text-indigo-400" />
                <span>Artists</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {artists.map((artist) => (
                  <div
                    key={artist.id}
                    onClick={() => {
                      setQuery(artist.name);
                      performSearch(artist.name, selectedLanguage, selectedProvider);
                    }}
                    className="p-4 rounded-2xl glass-card text-center cursor-pointer group"
                  >
                    <div className="w-20 h-20 mx-auto rounded-full overflow-hidden bg-zinc-800 mb-3 shadow-lg group-hover:scale-105 transition-transform">
                      <img
                        src={artist.artwork || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80'}
                        alt={artist.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h4 className="text-xs sm:text-sm font-semibold text-white truncate group-hover:text-purple-400 transition-colors">
                      {artist.name}
                    </h4>
                    <p className="text-[11px] text-zinc-500 mt-0.5">{artist.genre || 'Artist'}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Album Results */}
          {albums.length > 0 && entityFilter !== 'song' && (
            <section>
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <Disc3 className="w-4 h-4 text-purple-400" />
                <span>Albums</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {albums.map((album) => (
                  <div
                    key={album.id}
                    onClick={() => {
                      setQuery(album.title);
                      performSearch(album.title, selectedLanguage, selectedProvider);
                    }}
                    className="p-3 rounded-2xl glass-card cursor-pointer group"
                  >
                    <div className="aspect-square w-full rounded-xl overflow-hidden bg-zinc-800 mb-3 shadow-md group-hover:scale-105 transition-transform">
                      <img src={album.artwork} alt={album.title} className="w-full h-full object-cover" />
                    </div>
                    <h4 className="text-xs sm:text-sm font-semibold text-white truncate group-hover:text-purple-400 transition-colors">
                      {album.title}
                    </h4>
                    <p className="text-[11px] text-zinc-400 truncate mt-0.5">{album.artist}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Empty Result State */}
          {songs.length === 0 && artists.length === 0 && albums.length === 0 && (
            <div className="py-16 text-center max-w-md mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-zinc-900 flex items-center justify-center mx-auto mb-4 border border-white/5 text-zinc-500">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">No results found for "{query}"</h3>
              <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                Try searching for a different song title or artist, or select "All Languages" to broaden results.
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Initial Landing View when user hasn't typed yet */
        <div className="space-y-8 pt-4">
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-zinc-400" />
                  <span>Recent Searches</span>
                </h3>
                <button
                  onClick={handleClearHistory}
                  className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear History</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {recentSearches.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleSelectRecent(item.query)}
                    className="px-3.5 py-1.5 bg-zinc-900/70 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-xl text-xs border border-white/5 transition-all flex items-center gap-1.5"
                  >
                    <span>{item.query}</span>
                    {item.language && item.language !== 'all' && (
                      <span className="text-[10px] text-purple-400 font-medium">({item.language})</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Real Song Prompts */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Trending Search Ideas</span>
            </h3>

            <div className="flex flex-wrap gap-2.5">
              {quickSearchPrompts.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(item);
                    performSearch(item, selectedLanguage, selectedProvider);
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-purple-950/40 to-indigo-950/40 hover:from-purple-900/50 hover:to-indigo-900/50 text-purple-200 border border-purple-500/20 rounded-xl text-xs font-medium transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
