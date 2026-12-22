import React, { useEffect, useState } from 'react';
import {
  Heart,
  Info,
  ListMusic,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { storageService } from '../../services/storageService';
import { Song } from '../../types/music';

interface MusicPlayerProps {
  onOpenDetails?: (song: Song) => void;
  onAddToPlaylist?: (song: Song) => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  onOpenDetails,
  onAddToPlaylist,
}) => {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    queue,
    queueIndex,
    repeatMode,
    isShuffled,
    playbackMode,
    isPlayerExpanded,
    togglePlay,
    seek,
    setVolume,
    toggleMute,
    playNext,
    playPrevious,
    removeFromQueue,
    clearQueue,
    toggleRepeat,
    toggleShuffle,
    setPlaybackMode,
    setIsPlayerExpanded,
    playSong,
  } = usePlayer();

  const [isLiked, setIsLiked] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [isDraggingSeek, setIsDraggingSeek] = useState(false);
  const [dragTime, setDragTime] = useState(0);

  useEffect(() => {
    if (currentSong) {
      storageService.isFavorite(currentSong.id).then(setIsLiked);
    }
  }, [currentSong?.id]);

  if (!currentSong) return null;

  const handleToggleLike = async () => {
    if (!currentSong) return;
    const updated = await storageService.toggleFavorite(currentSong);
    setIsLiked(updated);
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const activeProgress = duration > 0 ? ((isDraggingSeek ? dragTime : currentTime) / duration) * 100 : 0;

  // YouTube embed video ID
  const effectiveYoutubeId = currentSong.youtubeVideoId || (currentSong.provider === 'youtube' ? currentSong.providerId : null);

  return (
    <>
      {/* Floating Video Drawer for Authorized YouTube playback */}
      {playbackMode === 'youtube' && effectiveYoutubeId && (
        <div
          className={`fixed z-40 transition-all duration-300 shadow-2xl rounded-2xl overflow-hidden border border-white/10 bg-black ${
            isPlayerExpanded
              ? 'inset-4 sm:inset-10 md:inset-20 flex flex-col justify-center'
              : 'bottom-24 right-4 sm:right-8 w-72 sm:w-80 aspect-video'
          }`}
        >
          <div className="absolute top-2 right-2 z-10 flex items-center gap-1.5">
            <button
              onClick={() => setIsPlayerExpanded(!isPlayerExpanded)}
              className="p-1.5 bg-black/80 hover:bg-black text-white rounded-lg backdrop-blur-md transition-colors"
              title={isPlayerExpanded ? 'Minimize' : 'Expand'}
            >
              {isPlayerExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setPlaybackMode('audio')}
              className="p-1.5 bg-black/80 hover:bg-black text-white rounded-lg backdrop-blur-md transition-colors"
              title="Switch to audio"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <iframe
            src={`https://www.youtube-nocookie.com/embed/${effectiveYoutubeId}?autoplay=1&enablejsapi=1&origin=${encodeURIComponent(
              typeof window !== 'undefined' ? window.location.origin : ''
            )}`}
            title={currentSong.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      )}

      {/* Queue Drawer */}
      {showQueue && (
        <div className="fixed bottom-24 right-4 sm:right-8 z-40 w-80 sm:w-96 max-h-[480px] flex flex-col bg-[#101222] border border-white/10 rounded-2xl shadow-2xl backdrop-blur-xl animate-in slide-in-from-bottom-5 duration-200">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ListMusic className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-semibold text-white">Playback Queue</h3>
              <span className="text-[11px] text-zinc-400">({queue.length})</span>
            </div>
            <div className="flex items-center gap-2">
              {queue.length > 0 && (
                <button
                  onClick={clearQueue}
                  className="text-xs text-zinc-400 hover:text-red-400 transition-colors flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> Clear
                </button>
              )}
              <button
                onClick={() => setShowQueue(false)}
                className="p-1 text-zinc-400 hover:text-white rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-2 overflow-y-auto flex-1 space-y-1">
            {queue.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-8">Queue is empty</p>
            ) : (
              queue.map((song, idx) => {
                const isCurrent = idx === queueIndex;
                return (
                  <div
                    key={`${song.id}-${idx}`}
                    onClick={() => playSong(song)}
                    className={`flex items-center justify-between p-2 rounded-xl cursor-pointer text-xs transition-colors ${
                      isCurrent
                        ? 'bg-purple-950/40 text-purple-300 font-medium'
                        : 'text-zinc-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <img
                        src={song.artwork}
                        alt={song.title}
                        className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
                      />
                      <div className="truncate">
                        <p className="truncate text-white font-medium">{song.title}</p>
                        <p className="text-[10px] text-zinc-400 truncate">{song.artist}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {isCurrent && (
                        <span className="px-1.5 py-0.5 bg-purple-600/30 text-purple-300 text-[9px] rounded font-semibold">
                          PLAYING
                        </span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromQueue(idx);
                        }}
                        className="p-1 text-zinc-500 hover:text-zinc-300"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Main Persistent Bottom Player */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 glass-player h-20 sm:h-22 px-3 sm:px-6 flex flex-col justify-center">
        {/* Progress Bar (on top edge of player) */}
        <div className="absolute top-0 left-0 right-0 h-1.5 group cursor-pointer bg-zinc-800/80">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 relative transition-all"
            style={{ width: `${Math.min(100, Math.max(0, activeProgress))}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <input
            type="range"
            min={0}
            max={duration || 30}
            step={0.5}
            value={isDraggingSeek ? dragTime : currentTime}
            onMouseDown={() => setIsDraggingSeek(true)}
            onChange={(e) => setDragTime(Number(e.target.value))}
            onMouseUp={() => {
              seek(dragTime);
              setIsDraggingSeek(false);
            }}
            onTouchEnd={() => {
              seek(dragTime);
              setIsDraggingSeek(false);
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>

        {/* Player Controls Grid */}
        <div className="flex items-center justify-between gap-2 sm:gap-6 w-full">
          {/* Left: Track Information */}
          <div className="flex items-center gap-3 min-w-0 flex-1 max-w-[280px] sm:max-w-xs">
            <div
              onClick={() => onOpenDetails && onOpenDetails(currentSong)}
              className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-zinc-900 shadow-md cursor-pointer group"
            >
              <img
                src={currentSong.artwork}
                alt={currentSong.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Info className="w-3.5 h-3.5 text-white" />
              </div>
            </div>

            <div className="min-w-0 truncate">
              <h4
                onClick={() => onOpenDetails && onOpenDetails(currentSong)}
                className="text-xs sm:text-sm font-semibold text-white truncate cursor-pointer hover:text-purple-400 transition-colors"
                title={currentSong.title}
              >
                {currentSong.title}
              </h4>
              <p className="text-[11px] sm:text-xs text-zinc-400 truncate mt-0.5" title={currentSong.artist}>
                {currentSong.artist}
              </p>
            </div>

            {/* Like button on player */}
            <button
              onClick={handleToggleLike}
              className="p-1.5 text-zinc-400 hover:text-rose-500 transition-colors flex-shrink-0 ml-1"
              title={isLiked ? 'Unlike' : 'Like'}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          </div>

          {/* Center: Playback Controls & Timeline */}
          <div className="flex flex-col items-center justify-center flex-1 max-w-lg">
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Shuffle */}
              <button
                onClick={toggleShuffle}
                className={`p-1.5 rounded-lg transition-colors hidden sm:block ${
                  isShuffled ? 'text-purple-400 bg-purple-950/30' : 'text-zinc-400 hover:text-white'
                }`}
                title="Shuffle"
              >
                <Shuffle className="w-3.5 h-3.5" />
              </button>

              {/* Prev */}
              <button
                onClick={playPrevious}
                className="p-1.5 text-zinc-300 hover:text-white transition-colors"
                title="Previous track"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              {/* Play / Pause Primary Button */}
              <button
                onClick={togglePlay}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white flex items-center justify-center shadow-lg shadow-purple-600/30 hover:scale-105 active:scale-95 transition-all"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
                ) : (
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-white translate-x-0.5" />
                )}
              </button>

              {/* Next */}
              <button
                onClick={playNext}
                className="p-1.5 text-zinc-300 hover:text-white transition-colors"
                title="Next track"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              {/* Repeat */}
              <button
                onClick={toggleRepeat}
                className={`p-1.5 rounded-lg transition-colors hidden sm:block ${
                  repeatMode !== 'off' ? 'text-purple-400 bg-purple-950/30' : 'text-zinc-400 hover:text-white'
                }`}
                title={`Repeat: ${repeatMode}`}
              >
                {repeatMode === 'one' ? <Repeat1 className="w-3.5 h-3.5" /> : <Repeat className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Time Indicators */}
            <div className="flex items-center gap-2 text-[10px] sm:text-xs text-zinc-400 font-mono mt-1">
              <span>{formatTime(isDraggingSeek ? dragTime : currentTime)}</span>
              <span>/</span>
              <span>{formatTime(duration)}</span>

              {/* Playback Mode Badge */}
              <div className="hidden md:flex items-center gap-1 ml-2">
                {currentSong.youtubeVideoId && (
                  <button
                    onClick={() => setPlaybackMode(playbackMode === 'youtube' ? 'audio' : 'youtube')}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 transition-all ${
                      playbackMode === 'youtube'
                        ? 'bg-red-600/80 text-white shadow-sm'
                        : 'bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700'
                    }`}
                    title="Toggle Authorized YouTube Player"
                  >
                    <Video className="w-2.5 h-2.5" />
                    <span>{playbackMode === 'youtube' ? 'Official Video' : 'Switch to YT'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Actions, Volume & Queue */}
          <div className="flex items-center justify-end gap-2 sm:gap-4 flex-1 max-w-[200px]">
            {/* Queue Toggle */}
            <button
              onClick={() => setShowQueue(!showQueue)}
              className={`p-2 rounded-xl transition-colors relative ${
                showQueue ? 'bg-purple-950/40 text-purple-400' : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
              title="Queue"
            >
              <ListMusic className="w-4 h-4" />
              {queue.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-purple-500" />
              )}
            </button>

            {/* Volume Control (desktop) */}
            <div className="hidden lg:flex items-center gap-2">
              <button
                onClick={toggleMute}
                className="text-zinc-400 hover:text-white transition-colors"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-20 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
