import React, { useEffect, useState } from 'react';
import {
  Check,
  Globe2,
  Heart,
  ListMusic,
  LogOut,
  Music2,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { storageService } from '../services/storageService';
import { SUPPORTED_LANGUAGES } from '../services/unifiedMusicService';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, signOut, isSupabaseActive } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [preferredLangs, setPreferredLangs] = useState<string[]>(user?.preferredLanguages || ['all', 'english', 'hindi', 'telugu']);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [stats, setStats] = useState({ favoritesCount: 0, playlistsCount: 0, historyCount: 0 });

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setPreferredLangs(user.preferredLanguages || ['all', 'english']);
    }

    Promise.all([
      storageService.getFavorites(),
      storageService.getPlaylists(),
      storageService.getRecentlyPlayed(),
    ]).then(([favs, pls, rp]) => {
      setStats({
        favoritesCount: favs.length,
        playlistsCount: pls.length,
        historyCount: rp.length,
      });
    });
  }, [user]);

  const toggleLanguage = (code: string) => {
    if (preferredLangs.includes(code)) {
      if (preferredLangs.length > 1) {
        setPreferredLangs(preferredLangs.filter((l) => l !== code));
      }
    } else {
      setPreferredLangs([...preferredLangs, code]);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      displayName: displayName.trim(),
      preferredLanguages: preferredLangs,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  if (!user) return null;

  return (
    <div className="p-4 sm:p-8 space-y-8 pb-28 max-w-4xl mx-auto">
      {/* Profile Card Header */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-purple-950/40 via-[#101224] to-indigo-950/30 border border-purple-500/20 backdrop-blur-xl shadow-2xl flex flex-col sm:flex-row items-center sm:items-end gap-6 text-center sm:text-left">
        <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden border-2 border-purple-500 shadow-2xl shadow-purple-600/30 flex-shrink-0">
          <img
            src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
            alt={user.displayName}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <span className="px-2.5 py-0.5 bg-purple-500/20 text-purple-300 text-[11px] font-semibold rounded-full border border-purple-500/30">
              Listener Profile
            </span>
            {isSupabaseActive && (
              <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold rounded-full border border-emerald-500/30">
                Supabase Synced
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight truncate">
            {user.displayName}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 truncate">{user.email}</p>

          <p className="text-[11px] text-zinc-500 pt-1">
            Member since {new Date(user.createdAt).toLocaleDateString()}
          </p>
        </div>

        <button
          onClick={() => signOut()}
          className="px-4 py-2 bg-zinc-900 border border-white/10 hover:border-red-500/40 text-zinc-300 hover:text-red-400 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors self-center sm:self-end"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* User Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-white/5 text-center">
          <Heart className="w-5 h-5 text-rose-400 mx-auto mb-1.5" />
          <p className="text-xl sm:text-2xl font-bold text-white">{stats.favoritesCount}</p>
          <p className="text-[11px] text-zinc-400">Liked Songs</p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-white/5 text-center">
          <ListMusic className="w-5 h-5 text-purple-400 mx-auto mb-1.5" />
          <p className="text-xl sm:text-2xl font-bold text-white">{stats.playlistsCount}</p>
          <p className="text-[11px] text-zinc-400">Playlists Created</p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-white/5 text-center">
          <Music2 className="w-5 h-5 text-indigo-400 mx-auto mb-1.5" />
          <p className="text-xl sm:text-2xl font-bold text-white">{stats.historyCount}</p>
          <p className="text-[11px] text-zinc-400">Recent Plays</p>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSave} className="p-6 rounded-2xl bg-zinc-900/40 border border-white/5 space-y-6">
        <h3 className="text-base font-bold text-white">Profile Preferences</h3>

        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-2">Display Name</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full px-4 py-2.5 bg-zinc-900 border border-white/10 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* Preferred Languages */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <Globe2 className="w-3.5 h-3.5 text-purple-400" />
              <span>Preferred Music Languages</span>
            </label>
            <span className="text-[11px] text-zinc-500">Pick languages you want highlighted</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-1">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const isChecked = preferredLangs.includes(lang.code);
              return (
                <button
                  type="button"
                  key={lang.code}
                  onClick={() => toggleLanguage(lang.code)}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-xs text-left transition-all ${
                    isChecked
                      ? 'bg-purple-950/40 border-purple-500/40 text-purple-200'
                      : 'bg-zinc-900/60 border-white/5 text-zinc-400 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  <span className="truncate">{lang.name}</span>
                  <div
                    className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                      isChecked ? 'bg-purple-600 border-purple-500 text-white' : 'border-zinc-700 text-transparent'
                    }`}
                  >
                    <Check className="w-2.5 h-2.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          {saveSuccess ? (
            <span className="text-xs text-emerald-400 flex items-center gap-1">
              <Check className="w-4 h-4" /> Preferences saved successfully!
            </span>
          ) : <span />}

          <button
            type="submit"
            className="py-2.5 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-purple-600/30 transition-all cursor-pointer"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};
