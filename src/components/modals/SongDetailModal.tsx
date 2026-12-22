import React, { useEffect, useState } from 'react';
import { Calendar, Check, Disc3, Heart, ListPlus, Music2, Play, Share2, ShieldCheck, Timer, Video, X } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { storageService } from '../../services/storageService';
import { Song } from '../../types/music';

interface SongDetailModalProps {
  song: Song | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToPlaylist: (song: Song) => void;
}

export const SongDetailModal: React.FC<SongDetailModalProps> = ({
  song,
  isOpen,
  onClose,
  onAddToPlaylist,
}) => {
  const { playSong, currentSong, isPlaying } = usePlayer();
  const [isLiked, setIsLiked] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (song) {
      storageService.isFavorite(song.id).then(setIsLiked);
    }
  }, [song, isOpen]);

  if (!isOpen || !song) return null;

  const isCurrentActive = currentSong?.id === song.id && isPlaying;

  const handleToggleLike = async () => {
    const updated = await storageService.toggleFavorite(song);
    setIsLiked(updated);
  };

  const handleShare = () => {
    const shareText = `Listening to "${song.title}" by ${song.artist} on TuneFree!`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '3:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg p-6 sm:p-7 bg-[#111326] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        {/* Glow ambient background */}
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Content */}
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          <div className="relative group w-44 h-44 sm:w-48 sm:h-48 rounded-xl overflow-hidden flex-shrink-0 shadow-xl border border-white/10 mx-auto sm:mx-0">
            <img
              src={song.artwork}
              alt={song.title}
              className="w-full h-full object-cover"
            />
            {song.playbackType === 'youtube_embed' || song.youtubeVideoId ? (
              <span className="absolute top-2 left-2 px-2 py-0.5 bg-red-600/90 text-white text-[10px] font-semibold rounded flex items-center gap-1 shadow">
                <Video className="w-3 h-3" /> YouTube
              </span>
            ) : (
              <span className="absolute top-2 left-2 px-2 py-0.5 bg-purple-600/90 text-white text-[10px] font-semibold rounded flex items-center gap-1 shadow">
                <Music2 className="w-3 h-3" /> Apple Preview
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0 flex flex-col justify-between w-full">
            <div>
              <span className="inline-block px-2.5 py-0.5 bg-white/5 border border-white/10 text-zinc-300 text-[11px] rounded-full uppercase tracking-wider mb-2 font-medium">
                {song.genre || 'Music'}
              </span>

              <h2 className="text-xl font-bold text-white tracking-tight leading-snug line-clamp-2">
                {song.title}
              </h2>
              <p className="text-sm font-medium text-purple-400 mt-1 line-clamp-1">{song.artist}</p>

              <div className="mt-4 space-y-1.5 text-xs text-zinc-400">
                <div className="flex items-center gap-2">
                  <Disc3 className="w-3.5 h-3.5 text-zinc-500" />
                  <span className="truncate">Album: {song.album || 'Single'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Timer className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Duration: {formatDuration(song.duration)}</span>
                </div>
                {song.releaseDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                    <span>Released: {song.releaseDate}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Legal badge */}
            <div className="mt-4 p-2.5 bg-zinc-900/80 border border-white/5 rounded-xl flex items-start gap-2 text-[11px] text-zinc-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>
                Authorized music playback compliant with provider terms. No downloading or scraping.
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              playSong(song);
              onClose();
            }}
            className="flex-1 min-w-[140px] py-2.5 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition-all"
          >
            <Play className={`w-4 h-4 fill-white ${isCurrentActive ? 'animate-pulse' : ''}`} />
            <span>{isCurrentActive ? 'Now Playing' : 'Play Song'}</span>
          </button>

          <button
            onClick={handleToggleLike}
            className={`p-2.5 rounded-xl border transition-colors ${
              isLiked
                ? 'bg-rose-950/40 border-rose-500/40 text-rose-400'
                : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
            }`}
            title={isLiked ? 'Unlike' : 'Like'}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>

          <button
            onClick={() => {
              onClose();
              onAddToPlaylist(song);
            }}
            className="p-2.5 bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white rounded-xl transition-colors"
            title="Add to Playlist"
          >
            <ListPlus className="w-4 h-4" />
          </button>

          <button
            onClick={handleShare}
            className="p-2.5 bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white rounded-xl transition-colors relative"
            title="Share"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
