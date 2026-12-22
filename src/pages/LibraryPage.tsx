import React, { useEffect, useState } from 'react';
import {
  Clock,
  Heart,
  History,
  ListMusic,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { SongRow } from '../components/common/SongRow';
import { usePlayer } from '../context/PlayerContext';
import { storageService } from '../services/storageService';
import { Playlist, RecentlyPlayedItem, Song } from '../types/music';

interface LibraryPageProps {
  onOpenPlaylist: (playlist: Playlist) => void;
  onCreatePlaylist: () => void;
  onNavigateToLiked: () => void;
  onOpenDetails: (song: Song) => void;
  onAddToPlaylist: (song: Song) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({
  onOpenPlaylist,
  onCreatePlaylist,
  onNavigateToLiked,
  onOpenDetails,
  onAddToPlaylist,
}) => {
  const [activeTab, setActiveTab] = useState<'playlists' | 'liked' | 'history'>('playlists');
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [likedSongs, setLikedSongs] = useState<Song[]>([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState<RecentlyPlayedItem[]>([]);
  const { playSong } = usePlayer();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [pls, favs, rp] = await Promise.all([
      storageService.getPlaylists(),
      storageService.getFavorites(),
      storageService.getRecentlyPlayed(),
    ]);
    setPlaylists(pls);
    setLikedSongs(favs);
    setRecentlyPlayed(rp);
  };

  const handleClearHistory = async () => {
    await storageService.clearRecentlyPlayed();
    setRecentlyPlayed([]);
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 pb-28 max-w-7xl mx-auto">
      {/* Title & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Your Library</h1>
          <p className="text-xs text-zinc-400 mt-1">Manage your playlists, liked tracks, and listening history</p>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-zinc-900/80 border border-white/5 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('playlists')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'playlists'
                ? 'bg-purple-600 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <ListMusic className="w-3.5 h-3.5" />
            <span>Playlists ({playlists.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('liked')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'liked'
                ? 'bg-purple-600 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Liked ({likedSongs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'bg-purple-600 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>History ({recentlyPlayed.length})</span>
          </button>
        </div>
      </div>

      {/* Playlists Tab */}
      {activeTab === 'playlists' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400 font-medium">Your customized collections</span>
            <button
              onClick={onCreatePlaylist}
              className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-purple-600/30 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Playlist</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {/* Create new card */}
            <div
              onClick={onCreatePlaylist}
              className="aspect-square rounded-2xl border-2 border-dashed border-white/10 hover:border-purple-500/50 hover:bg-purple-950/10 cursor-pointer flex flex-col items-center justify-center p-4 text-center transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-zinc-800 group-hover:bg-purple-600 flex items-center justify-center text-zinc-400 group-hover:text-white transition-colors mb-2 shadow">
                <Plus className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-zinc-300 group-hover:text-white">New Playlist</p>
              <p className="text-[10px] text-zinc-500 mt-0.5">Create and add songs</p>
            </div>

            {/* Playlists list */}
            {playlists.map((playlist) => (
              <div
                key={playlist.id}
                onClick={() => onOpenPlaylist(playlist)}
                className="p-3 rounded-2xl glass-card cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-square w-full rounded-xl overflow-hidden bg-zinc-800 mb-3 shadow-md relative">
                    <img
                      src={playlist.coverUrl || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&auto=format&fit=crop&q=80'}
                      alt={playlist.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white shadow-lg">
                        <Play className="w-4 h-4 fill-white translate-x-0.5" />
                      </div>
                    </div>
                  </div>
                  <h4 className="text-xs sm:text-sm font-semibold text-white truncate group-hover:text-purple-400 transition-colors">
                    {playlist.name}
                  </h4>
                  <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                    {playlist.songs.length} tracks
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Liked Songs Tab */}
      {activeTab === 'liked' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">All songs you've saved to your favorites</span>
            <button
              onClick={onNavigateToLiked}
              className="text-xs text-purple-400 hover:text-purple-300 font-medium"
            >
              Open full Liked Songs page →
            </button>
          </div>

          {likedSongs.length > 0 ? (
            <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-2 sm:p-3 space-y-1">
              {likedSongs.map((song, idx) => (
                <SongRow
                  key={song.id}
                  song={song}
                  index={idx}
                  onSelectDetails={onOpenDetails}
                  onAddToPlaylist={onAddToPlaylist}
                />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center">
              <p className="text-xs text-zinc-400">You haven't liked any songs yet.</p>
            </div>
          )}
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">Recently played tracks across your listening sessions</span>
            {recentlyPlayed.length > 0 && (
              <button
                onClick={handleClearHistory}
                className="text-xs text-zinc-400 hover:text-red-400 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear History</span>
              </button>
            )}
          </div>

          {recentlyPlayed.length > 0 ? (
            <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-2 sm:p-3 space-y-1">
              {recentlyPlayed.map((item, idx) => (
                <SongRow
                  key={`${item.id}-${idx}`}
                  song={item.song}
                  index={idx}
                  onSelectDetails={onOpenDetails}
                  onAddToPlaylist={onAddToPlaylist}
                />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center">
              <p className="text-xs text-zinc-400">No playback history yet. Start playing any song!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
