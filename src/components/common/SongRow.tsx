import React, { useEffect, useState } from 'react';
import { Heart, Info, ListPlus, Pause, Play, Trash2, Video } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { storageService } from '../../services/storageService';
import { Song } from '../../types/music';

interface SongRowProps {
  song: Song;
  index: number;
  showAlbum?: boolean;
  showDelete?: boolean;
  onDelete?: (songId: string) => void;
  onSelectDetails?: (song: Song) => void;
  onAddToPlaylist?: (song: Song) => void;
}

export const SongRow: React.FC<SongRowProps> = ({
  song,
  index,
  showAlbum = true,
  showDelete = false,
  onDelete,
  onSelectDetails,
  onAddToPlaylist,
}) => {
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();
  const [isLiked, setIsLiked] = useState(false);

  const isCurrentActive = currentSong?.id === song.id;
  const isCurrentlyPlaying = isCurrentActive && isPlaying;

  useEffect(() => {
    storageService.isFavorite(song.id).then(setIsLiked);
  }, [song.id]);

  const handlePlayToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCurrentActive) {
      togglePlay();
    } else {
      playSong(song);
    }
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = await storageService.toggleFavorite(song);
    setIsLiked(updated);
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '3:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div
      onClick={handlePlayToggle}
      className={`group flex items-center justify-between p-2.5 sm:px-4 rounded-xl cursor-pointer transition-colors ${
        isCurrentActive
          ? 'bg-purple-950/30 text-white'
          : 'hover:bg-white/[0.04] text-zinc-300'
      }`}
    >
      {/* Index & Artwork & Title */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
        {/* Index / Play indicator */}
        <div className="w-5 text-center flex items-center justify-center flex-shrink-0 text-xs text-zinc-500">
          {isCurrentlyPlaying ? (
            <div className="flex items-end gap-0.5 h-3.5">
              <span className="w-0.5 bg-purple-400 rounded-full animate-soundwave-1" />
              <span className="w-0.5 bg-purple-400 rounded-full animate-soundwave-2" />
              <span className="w-0.5 bg-purple-400 rounded-full animate-soundwave-3" />
            </div>
          ) : (
            <>
              <span className="group-hover:hidden">{index + 1}</span>
              <button
                onClick={handlePlayToggle}
                className="hidden group-hover:flex items-center justify-center text-white hover:text-purple-400"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnail */}
        <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-800 shadow">
          <img src={song.artwork} alt={song.title} className="w-full h-full object-cover" />
          {song.youtubeVideoId && (
            <div className="absolute top-0.5 left-0.5 p-0.5 bg-black/60 rounded">
              <Video className="w-2 h-2 text-red-400" />
            </div>
          )}
        </div>

        {/* Title & Artist */}
        <div className="min-w-0 truncate">
          <p
            className={`text-xs sm:text-sm font-medium truncate ${
              isCurrentActive ? 'text-purple-400 font-semibold' : 'text-zinc-100 group-hover:text-white'
            }`}
          >
            {song.title}
          </p>
          <p className="text-[11px] sm:text-xs text-zinc-400 truncate mt-0.5">
            {song.artist}
          </p>
        </div>
      </div>

      {/* Album (desktop only) */}
      {showAlbum && (
        <div className="hidden md:block flex-1 min-w-0 px-4">
          <p className="text-xs text-zinc-400 truncate">{song.album || 'Single'}</p>
        </div>
      )}

      {/* Actions & Duration */}
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        <button
          onClick={handleLike}
          className="p-1.5 text-zinc-500 hover:text-rose-400 transition-colors"
          title={isLiked ? 'Unlike' : 'Like'}
        >
          <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        {onAddToPlaylist && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToPlaylist(song);
            }}
            className="p-1.5 text-zinc-500 hover:text-white transition-colors"
            title="Add to playlist"
          >
            <ListPlus className="w-3.5 h-3.5" />
          </button>
        )}

        {onSelectDetails && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectDetails(song);
            }}
            className="p-1.5 text-zinc-500 hover:text-white transition-colors hidden sm:block"
            title="Song information"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        )}

        {showDelete && onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(song.id);
            }}
            className="p-1.5 text-zinc-500 hover:text-red-400 transition-colors"
            title="Remove from playlist"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}

        <span className="text-[11px] sm:text-xs text-zinc-500 font-mono w-10 text-right">
          {formatDuration(song.duration)}
        </span>
      </div>
    </div>
  );
};
