import React from 'react';
import { ChevronLeft, ChevronRight, Database, Search, Sparkles, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { NavPage } from './Sidebar';

interface HeaderProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  canGoBack: boolean;
  onBack: () => void;
  onForward: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  canGoBack,
  onBack,
  onForward,
}) => {
  const { user, openAuthModal, isSupabaseActive } = useAuth();

  return (
    <header className="h-16 px-4 sm:px-8 flex items-center justify-between border-b border-white/5 bg-[#080811]/60 backdrop-blur-md sticky top-0 z-20">
      {/* Navigation Arrows & Quick Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          <button
            onClick={onBack}
            disabled={!canGoBack}
            className="p-1.5 rounded-full bg-zinc-900/80 border border-white/5 text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Go back"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={onForward}
            className="p-1.5 rounded-full bg-zinc-900/80 border border-white/5 text-zinc-400 hover:text-white transition-colors"
            title="Go forward"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Search Bar (when not already on Search page) */}
        {currentPage !== 'search' && (
          <div
            onClick={() => onNavigate('search')}
            className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-zinc-900/70 border border-white/10 text-xs text-zinc-400 hover:border-purple-500/40 hover:text-zinc-200 cursor-pointer transition-all w-60 lg:w-72"
          >
            <Search className="w-3.5 h-3.5 text-zinc-400" />
            <span className="truncate">Search songs, artists, Telugu, Hindi...</span>
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Supabase status badge */}
        <div
          onClick={() => onNavigate('settings')}
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer transition-colors bg-zinc-900/80 border-white/5 hover:border-white/20"
          title="Click to check database configuration in Settings"
        >
          <Database className={`w-3 h-3 ${isSupabaseActive ? 'text-emerald-400' : 'text-purple-400'}`} />
          <span className="text-zinc-300">
            {isSupabaseActive ? 'Supabase Connected' : 'Local Storage Mode'}
          </span>
        </div>

        {/* User Button */}
        {user ? (
          <button
            onClick={() => onNavigate('profile')}
            className="flex items-center gap-2 p-1 sm:px-3 sm:py-1.5 rounded-full bg-zinc-900/80 border border-white/10 hover:border-purple-500/40 transition-colors"
          >
            <img
              src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80'}
              alt={user.displayName}
              className="w-6 h-6 rounded-full object-cover"
            />
            <span className="hidden sm:inline text-xs font-medium text-white max-w-[100px] truncate">
              {user.displayName}
            </span>
          </button>
        ) : (
          <button
            onClick={() => openAuthModal('login')}
            className="px-4 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-full text-xs font-semibold shadow-md shadow-purple-600/25 transition-all"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};
