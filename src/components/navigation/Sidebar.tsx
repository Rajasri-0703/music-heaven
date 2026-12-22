import React from 'react';
import {
  Compass,
  Heart,
  History,
  Home,
  ListMusic,
  LogIn,
  LogOut,
  Music2,
  Plus,
  Search,
  Settings,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export type NavPage =
  | 'landing'
  | 'home'
  | 'search'
  | 'library'
  | 'liked'
  | 'playlists'
  | 'playlist_detail'
  | 'recently_played'
  | 'profile'
  | 'settings';

interface SidebarProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage, data?: any) => void;
  onCreatePlaylist: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  onCreatePlaylist,
}) => {
  const { user, isAuthenticated, openAuthModal, signOut } = useAuth();

  const navItems = [
    { id: 'home' as NavPage, label: 'Home', icon: Home },
    { id: 'search' as NavPage, label: 'Search', icon: Search },
    { id: 'library' as NavPage, label: 'Your Library', icon: ListMusic },
  ];

  const libraryItems = [
    { id: 'liked' as NavPage, label: 'Liked Songs', icon: Heart, color: 'text-rose-400' },
    { id: 'recently_played' as NavPage, label: 'Recently Played', icon: History, color: 'text-indigo-400' },
    { id: 'settings' as NavPage, label: 'Settings', icon: Settings, color: 'text-zinc-400' },
  ];

  return (
    <aside className="hidden md:flex flex-col w-60 lg:w-64 h-full bg-[#0c0d18]/90 border-r border-white/5 backdrop-blur-xl z-30 select-none p-4 flex-shrink-0">
      {/* Brand Header */}
      <div
        onClick={() => onNavigate('home')}
        className="flex items-center gap-3 px-2 py-3 cursor-pointer group"
      >
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-purple-500 flex items-center justify-center shadow-lg shadow-purple-600/30 group-hover:scale-105 transition-transform">
          <Music2 className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-purple-200 bg-clip-text text-transparent">
              TuneFree
            </span>
            <span className="px-1.5 py-0.2 bg-purple-500/20 text-purple-300 text-[9px] font-bold rounded">
              FREE
            </span>
          </div>
          <p className="text-[10px] text-zinc-400">Discover Real Music</p>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mt-6 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                isActive
                  ? 'bg-purple-600/20 text-white font-semibold border border-purple-500/30 shadow-sm shadow-purple-900/30'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-purple-400' : 'text-zinc-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Divider */}
      <div className="my-5 border-t border-white/5" />

      {/* Library Section */}
      <div className="flex-1 overflow-y-auto space-y-1 pr-1">
        <div className="flex items-center justify-between px-3 py-1 mb-1">
          <span className="text-[11px] font-semibold tracking-wider uppercase text-zinc-400">
            Collection
          </span>
          <button
            onClick={onCreatePlaylist}
            className="p-1 text-zinc-400 hover:text-white hover:bg-white/5 rounded-md transition-colors"
            title="Create Playlist"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {libraryItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm transition-all ${
                isActive
                  ? 'bg-purple-600/20 text-white font-semibold border border-purple-500/30'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Icon className={`w-4 h-4 ${item.color}`} />
              <span>{item.label}</span>
            </button>
          );
        })}

        {/* TuneFree Promise Badge */}
        <div className="mt-6 p-3 bg-gradient-to-br from-purple-950/30 via-indigo-950/20 to-black border border-purple-500/15 rounded-xl">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-purple-300">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>TuneFree Promise</span>
          </div>
          <p className="text-[10px] text-zinc-400 mt-1 leading-relaxed">
            100% free music discovery. Zero TuneFree ads. Authorized playback only.
          </p>
        </div>
      </div>

      {/* User Section at Bottom */}
      <div className="pt-3 border-t border-white/5">
        {user ? (
          <div className="flex items-center justify-between p-2 rounded-xl bg-zinc-900/60 border border-white/5">
            <div
              onClick={() => onNavigate('profile')}
              className="flex items-center gap-2.5 min-w-0 cursor-pointer flex-1"
            >
              <img
                src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80'}
                alt={user.displayName}
                className="w-8 h-8 rounded-full object-cover border border-purple-500/40"
              />
              <div className="min-w-0 truncate">
                <p className="text-xs font-semibold text-white truncate">{user.displayName}</p>
                <p className="text-[10px] text-zinc-400 truncate">{user.email}</p>
              </div>
            </div>

            <button
              onClick={() => signOut()}
              className="p-1.5 text-zinc-400 hover:text-red-400 transition-colors rounded-lg hover:bg-white/5"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => openAuthModal('login')}
            className="w-full py-2 px-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-medium flex items-center justify-center gap-2 shadow-md transition-all"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </aside>
  );
};
