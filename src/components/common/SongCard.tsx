import React, { useEffect, useState } from 'react';
import { Heart, Info, ListPlus, Pause, Play, Video } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { storageService } from '../../services/storageService';
import { Song } from '../../types/music';

interface SongCardProps {
  song: Song;
  onSelectDetails?: (song: Song) => void;
  onAddToPlaylist?: (song: Song) => void;
}

export const SongCard: React.FC<SongCardProps> = ({
  song,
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

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCurrentActive) {
      togglePlay();
    } else {
      playSong(song);
    }
  };

  const handleLikeClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = await storageService.toggleFavorite(song);
    setIsLiked(updated);
  };

  const handleAddPlaylist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAddToPlaylist) onAddToPlaylist(song);
  };

  const handleDetailsClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onSelectDetails) onSelectDetails(song);
  };

  return (
    <div
      onClick={handlePlayClick}
      className={`group relative p-3 rounded-2xl cursor-pointer glass-card transition-all duration-300 ${
        isCurrentActive ? 'ring-1 ring-purple-500/50 bg-[#191b36]' : ''
      }`}
    >
      {/* Artwork Container */}
      <div className="relative aspect-square w-full rounded-xl overflow-hidden mb-3 bg-zinc-900 shadow-md">
        <img
          src={song.artwork}
          alt={song.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Hover / Active overlay */}
        <div
          className={`absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity flex items-center justify-center ${
            isCurrentlyPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <button
            onClick={handlePlayClick}
            className="w-12 h-12 rounded-full bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center shadow-lg shadow-purple-600/40 transform scale-90 group-hover:scale-100 transition-all"
          >
            {isCurrentlyPlaying ? (
              <Pause className="w-5 h-5 fill-white" />
            ) : (
              <Play className="w-5 h-5 fill-white translate-x-0.5" />
            )}
          </button>
        </div>

        {/* Provider badge */}
        <div className="absolute top-2 left-2 flex items-center gap-1">
          {song.youtubeVideoId || song.playbackType === 'youtube_embed' ? (
            <span className="px-1.5 py-0.5 bg-black/70 backdrop-blur-md rounded text-[10px] text-red-400 font-medium flex items-center gap-1">
              <Video className="w-2.5 h-2.5" /> YT
            </span>
          ) : (
            <span className="px-1.5 py-0.5 bg-black/70 backdrop-blur-md rounded text-[10px] text-purple-300 font-medium">
              Apple
            </span>
          )}
        </div>

        {/* Action icons on top right */}
        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleDetailsClick}
            className="p-1.5 bg-black/70 hover:bg-black/90 text-zinc-300 hover:text-white rounded-lg backdrop-blur-md transition-colors"
            title="Song details"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleAddPlaylist}
            className="p-1.5 bg-black/70 hover:bg-black/90 text-zinc-300 hover:text-white rounded-lg backdrop-blur-md transition-colors"
            title="Add to playlist"
          >
            <ListPlus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Playing soundwave indicator */}
        {isCurrentlyPlaying && (
          <div className="absolute bottom-2 right-2 flex items-end gap-0.5 h-4 px-1.5 py-1 bg-black/70 backdrop-blur-md rounded">
            <span className="w-0.5 bg-purple-400 rounded-full animate-soundwave-1" />
            <span className="w-0.5 bg-purple-400 rounded-full animate-soundwave-2" />
            <span className="w-0.5 bg-purple-400 rounded-full animate-soundwave-3" />
            <span className="w-0.5 bg-purple-400 rounded-full animate-soundwave-4" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex items-start justify-between gap-1">
        <div className="min-w-0 flex-1">
          <h4
            className={`text-xs sm:text-sm font-semibold truncate transition-colors ${
              isCurrentActive ? 'text-purple-400' : 'text-zinc-100 group-hover:text-white'
            }`}
            title={song.title}
          >
            {song.title}
          </h4>
          <p className="text-[11px] sm:text-xs text-zinc-400 truncate mt-0.5" title={song.artist}>
            {song.artist}
          </p>
        </div>

        <button
          onClick={handleLikeClick}
          className="p-1 text-zinc-500 hover:text-rose-400 transition-colors flex-shrink-0"
          title={isLiked ? 'Unlike' : 'Like'}
        >
          <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>
      </div>
    </div>
  );
};
