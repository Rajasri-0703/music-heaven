import React, { useState } from 'react';
import { ArrowLeft, Clock, ListMusic, Play, Shuffle, Trash2 } from 'lucide-react';
import { SongRow } from '../components/common/SongRow';
import { usePlayer } from '../context/PlayerContext';
import { storageService } from '../services/storageService';
import { Playlist, Song } from '../types/music';

interface PlaylistDetailPageProps {
  playlist: Playlist;
  onBack: () => void;
  onOpenDetails: (song: Song) => void;
  onAddToPlaylist: (song: Song) => void;
  onPlaylistUpdated: () => void;
  onNavigateToSearch: () => void;
}

export const PlaylistDetailPage: React.FC<PlaylistDetailPageProps> = ({
  playlist,
  onBack,
  onOpenDetails,
  onAddToPlaylist,
  onPlaylistUpdated,
  onNavigateToSearch,
}) => {
  const { playSong } = usePlayer();
  const [currentPlaylist, setCurrentPlaylist] = useState<Playlist>(playlist);

  const totalDuration = currentPlaylist.songs.reduce((acc, s) => acc + (s.duration || 180), 0);
  const totalMins = Math.floor(totalDuration / 60);

  const handlePlayAll = () => {
    if (currentPlaylist.songs.length > 0) {
      playSong(currentPlaylist.songs[0], currentPlaylist.songs);
    }
  };

  const handleShuffle = () => {
    if (currentPlaylist.songs.length > 0) {
      const shuffled = [...currentPlaylist.songs].sort(() => Math.random() - 0.5);
      playSong(shuffled[0], shuffled);
    }
  };

  const handleRemoveSong = async (songId: string) => {
    await storageService.removeSongFromPlaylist(currentPlaylist.id, songId);
    const updatedSongs = currentPlaylist.songs.filter((s) => s.id !== songId);
    setCurrentPlaylist({ ...currentPlaylist, songs: updatedSongs });
    onPlaylistUpdated();
  };

  const handleDeletePlaylist = async () => {
    if (confirm(`Are you sure you want to delete "${currentPlaylist.name}"?`)) {
      await storageService.deletePlaylist(currentPlaylist.id);
      onPlaylistUpdated();
      onBack();
    }
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 pb-28 max-w-7xl mx-auto">
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Playlists</span>
      </button>

      {/* Playlist Hero */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-10 bg-gradient-to-br from-purple-950/40 via-[#131427] to-indigo-950/30 border border-purple-500/20 backdrop-blur-xl shadow-2xl flex flex-col sm:flex-row items-center sm:items-end gap-6 text-center sm:text-left">
        <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden bg-zinc-800 shadow-2xl shadow-purple-900/40 flex-shrink-0 border border-white/10">
          <img
            src={currentPlaylist.coverUrl || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80'}
            alt={currentPlaylist.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-2 flex-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-purple-300">
            Custom Playlist
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            {currentPlaylist.name}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300 max-w-xl">
            {currentPlaylist.description || 'Personal music collection on TuneFree.'}
          </p>

          <div className="pt-2 flex items-center justify-center sm:justify-start gap-3 text-xs text-zinc-400 font-medium">
            <span>{currentPlaylist.songs.length} songs</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {totalMins} mins
            </span>
          </div>
        </div>

        {/* Delete Playlist Button */}
        <button
          onClick={handleDeletePlaylist}
          className="p-2.5 text-zinc-400 hover:text-red-400 border border-white/5 hover:border-red-500/30 rounded-xl bg-zinc-900/60 transition-colors self-end"
          title="Delete Playlist"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Action Row */}
      {currentPlaylist.songs.length > 0 && (
        <div className="flex items-center gap-3">
          <button
            onClick={handlePlayAll}
            className="py-3 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-2xl text-xs sm:text-sm shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Play All</span>
          </button>

          <button
            onClick={handleShuffle}
            className="p-3 bg-zinc-900 border border-white/10 hover:border-white/20 text-zinc-300 hover:text-white rounded-2xl transition-colors"
            title="Shuffle play"
          >
            <Shuffle className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tracklist */}
      {currentPlaylist.songs.length > 0 ? (
        <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-2 sm:p-3 space-y-1">
          {currentPlaylist.songs.map((song, idx) => (
            <SongRow
              key={`${song.id}-${idx}`}
              song={song}
              index={idx}
              showDelete={true}
              onDelete={handleRemoveSong}
              onSelectDetails={onOpenDetails}
              onAddToPlaylist={onAddToPlaylist}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center max-w-md mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-zinc-900 flex items-center justify-center mx-auto mb-3 border border-white/5 text-zinc-500">
            <ListMusic className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">This playlist is empty</h3>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
            Find real songs from any language and click "Add to Playlist" to populate this collection.
          </p>
          <button
            onClick={onNavigateToSearch}
            className="mt-4 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
          >
            Search Music
          </button>
        </div>
      )}
    </div>
  );
};
