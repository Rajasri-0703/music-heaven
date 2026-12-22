import React from 'react';
import {
  Ban,
  CheckCircle2,
  Globe2,
  Heart,
  ListMusic,
  Music,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Song } from '../types/music';

interface LandingPageProps {
  onStartListening: () => void;
  onSelectSong: (song: Song) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartListening,
  onSelectSong,
}) => {
  const showcaseSongs = [
    {
      title: 'Kesariya',
      artist: 'Arijit Singh & Pritam',
      language: 'Hindi (Bollywood)',
      artwork: 'https://i.ytimg.com/vi/BddP6PYo2gs/hqdefault.jpg',
      ytId: 'BddP6PYo2gs',
    },
    {
      title: 'Butta Bomma',
      artist: 'Armaan Malik & Thaman S',
      language: 'Telugu (Tollywood)',
      artwork: 'https://i.ytimg.com/vi/2mDCVzruYzQ/hqdefault.jpg',
      ytId: '2mDCVzruYzQ',
    },
    {
      title: 'Arabic Kuthu',
      artist: 'Anirudh Ravichander',
      language: 'Tamil (Kollywood)',
      artwork: 'https://i.ytimg.com/vi/KUN5Uf9mObQ/hqdefault.jpg',
      ytId: 'KUN5Uf9mObQ',
    },
    {
      title: 'APT.',
      artist: 'ROSÉ & Bruno Mars',
      language: 'Global Pop',
      artwork: 'https://i.ytimg.com/vi/ekr2nIex040/hqdefault.jpg',
      ytId: 'ekr2nIex040',
    },
  ];

  return (
    <div className="relative min-h-[calc(100vh-80px)] flex flex-col justify-between p-4 sm:p-8 lg:p-12 overflow-hidden">
      {/* Background ambient light */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-purple-600/15 rounded-full blur-[140px] pointer-events-none" />

      {/* Hero Section */}
      <div className="max-w-4xl mx-auto text-center pt-8 sm:pt-14 relative z-10">
        {/* Anti-ad / Anti-paywall badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-950/50 border border-purple-500/30 text-purple-300 text-xs font-semibold mb-6 shadow-lg shadow-purple-950/50">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span>Zero TuneFree Ads • No Subscription Fees • 100% Real Music</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1]">
          Discover music from <br />
          <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-pink-400 bg-clip-text text-transparent">
            around the world.
          </span>
        </h1>

        <p className="mt-5 text-base sm:text-lg text-zinc-300 max-w-2xl mx-auto leading-relaxed">
          TuneFree is your open portal to real global music. Search Telugu, Hindi, Tamil, Korean,
          Japanese, English, and worldwide songs through authorized APIs with zero fake songs.
        </p>

        {/* CTA Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onStartListening}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-2xl text-base shadow-xl shadow-purple-600/35 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>Start Listening Now</span>
          </button>

          <button
            onClick={onStartListening}
            className="w-full sm:w-auto px-6 py-4 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 border border-white/10 font-semibold rounded-2xl text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4 text-purple-400" />
            <span>Search Catalog</span>
          </button>
        </div>

        {/* Core Pillars */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto text-left">
          <div className="p-4 rounded-xl bg-zinc-900/50 border border-white/5 backdrop-blur-md">
            <Globe2 className="w-5 h-5 text-indigo-400 mb-2" />
            <h4 className="text-xs sm:text-sm font-semibold text-white">Multi-Language</h4>
            <p className="text-[11px] text-zinc-400 mt-1">Telugu, Hindi, Tamil, K-Pop, J-Pop & more.</p>
          </div>

          <div className="p-4 rounded-xl bg-zinc-900/50 border border-white/5 backdrop-blur-md">
            <ShieldCheck className="w-5 h-5 text-emerald-400 mb-2" />
            <h4 className="text-xs sm:text-sm font-semibold text-white">Authorized Only</h4>
            <p className="text-[11px] text-zinc-400 mt-1">Official YouTube & Apple Music embeds.</p>
          </div>

          <div className="p-4 rounded-xl bg-zinc-900/50 border border-white/5 backdrop-blur-md">
            <Ban className="w-5 h-5 text-rose-400 mb-2" />
            <h4 className="text-xs sm:text-sm font-semibold text-white">No TuneFree Ads</h4>
            <p className="text-[11px] text-zinc-400 mt-1">No banner spam or fake upgrade popups.</p>
          </div>

          <div className="p-4 rounded-xl bg-zinc-900/50 border border-white/5 backdrop-blur-md">
            <ListMusic className="w-5 h-5 text-purple-400 mb-2" />
            <h4 className="text-xs sm:text-sm font-semibold text-white">Playlists & Likes</h4>
            <p className="text-[11px] text-zinc-400 mt-1">Save favorites and organize tracks easily.</p>
          </div>
        </div>
      </div>

      {/* Real Showcase Songs */}
      <div className="max-w-5xl mx-auto w-full mt-14 mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-white">Real Songs Ready to Play</h3>
            <p className="text-xs text-zinc-400">Authentic hits available right away</p>
          </div>
          <button
            onClick={onStartListening}
            className="text-xs text-purple-400 hover:text-purple-300 font-medium"
          >
            Explore all →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {showcaseSongs.map((song, i) => (
            <div
              key={i}
              onClick={() => {
                onSelectSong({
                  id: `landing-${song.ytId}`,
                  provider: 'youtube',
                  providerId: song.ytId,
                  title: song.title,
                  artist: song.artist,
                  album: 'Official Track',
                  artwork: song.artwork,
                  duration: 220,
                  playbackType: 'youtube_embed',
                  youtubeVideoId: song.ytId,
                });
              }}
              className="group p-3 rounded-2xl glass-card cursor-pointer flex items-center gap-3.5"
            >
              <div className="relative w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-zinc-800 shadow-md">
                <img src={song.artwork} alt={song.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Play className="w-4 h-4 fill-white text-white" />
                </div>
              </div>

              <div className="min-w-0">
                <span className="text-[10px] font-semibold text-purple-400 uppercase tracking-wider block">
                  {song.language}
                </span>
                <h4 className="text-xs sm:text-sm font-semibold text-white truncate">{song.title}</h4>
                <p className="text-[11px] text-zinc-400 truncate">{song.artist}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
