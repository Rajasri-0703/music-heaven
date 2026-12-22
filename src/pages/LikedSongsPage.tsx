import React, { useEffect, useState } from 'react';
import { Heart, Play, Shuffle } from 'lucide-react';
import { SongRow } from '../components/common/SongRow';
import { usePlayer } from '../context/PlayerContext';
import { storageService } from '../services/storageService';
import { Song } from '../types/music';

interface LikedSongsPageProps {
  onOpenDetails: (song: Song) => void;
  onAddToPlaylist: (song: Song) => void;
  onNavigateToSearch: () => void;
}

export const LikedSongsPage: React.FC<LikedSongsPageProps> = ({
  onOpenDetails,
  onAddToPlaylist,
  onNavigateToSearch,
}) => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const { playSong } = usePlayer();

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    setLoading(true);
    const favs = await storageService.getFavorites();
    setSongs(favs);
    setLoading(false);
  };

  const totalDurationSeconds = songs.reduce((acc, s) => acc + (s.duration || 180), 0);
  const totalMins = Math.floor(totalDurationSeconds / 60);

  const handlePlayAll = () => {
    if (songs.length > 0) {
      playSong(songs[0], songs);
    }
  };

  const handleShufflePlay = () => {
    if (songs.length > 0) {
      const shuffled = [...songs].sort(() => Math.random() - 0.5);
      playSong(shuffled[0], shuffled);
    }
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 pb-28 max-w-7xl mx-auto">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-10 bg-gradient-to-br from-rose-950/40 via-[#141224] to-purple-950/30 border border-rose-500/20 backdrop-blur-xl shadow-2xl flex flex-col sm:flex-row items-center sm:items-end gap-6 text-center sm:text-left">
        <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl bg-gradient-to-tr from-rose-600 to-purple-600 flex items-center justify-center shadow-2xl shadow-rose-600/40 flex-shrink-0">
          <Heart className="w-16 h-16 sm:w-20 sm:h-20 text-white fill-white" />
        </div>

        <div className="space-y-2 flex-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">
            Playlist
          </span>
          <h1 className="text-2xl sm:text-5xl font-black text-white tracking-tight">
            Liked Songs
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300">
            All the songs you have saved with a heart. Synced to your profile.
          </p>

          <div className="pt-2 flex items-center justify-center sm:justify-start gap-3 text-xs text-zinc-400 font-medium">
            <span>{songs.length} songs</span>
            <span>•</span>
            <span>{totalMins} minutes</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      {songs.length > 0 && (
        <div className="flex items-center gap-3">
          <button
            onClick={handlePlayAll}
            className="py-3 px-6 bg-gradient-to-r from-rose-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white font-bold rounded-2xl text-xs sm:text-sm shadow-lg shadow-rose-600/30 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Play All</span>
          </button>

          <button
            onClick={handleShufflePlay}
            className="p-3 bg-zinc-900 border border-white/10 hover:border-white/20 text-zinc-300 hover:text-white rounded-2xl transition-colors"
            title="Shuffle play"
          >
            <Shuffle className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Song List */}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-14 bg-zinc-900/40 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : songs.length > 0 ? (
        <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-2 sm:p-3 space-y-1">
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
      ) : (
        <div className="py-16 text-center max-w-md mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-zinc-900 flex items-center justify-center mx-auto mb-3 border border-white/5 text-zinc-500">
            <Heart className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No liked songs yet</h3>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
            Click the heart icon on any song you discover to add it to your Liked Songs collection.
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
