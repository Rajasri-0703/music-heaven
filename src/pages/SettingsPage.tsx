import React, { useState } from 'react';
import {
  Check,
  Copy,
  Database,
  ExternalLink,
  Info,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { isSupabaseConfigured } from '../services/supabaseClient';

export const SettingsPage: React.FC = () => {
  const [copiedSchema, setCopiedSchema] = useState(false);
  const [clearedData, setClearedData] = useState(false);

  const handleCopySchemaPath = () => {
    navigator.clipboard?.writeText('/supabase_schema.sql');
    setCopiedSchema(true);
    setTimeout(() => setCopiedSchema(false), 2000);
  };

  const handleResetLocal = () => {
    if (confirm('Clear local cache and reset TuneFree storage?')) {
      localStorage.clear();
      setClearedData(true);
      setTimeout(() => {
        window.location.reload();
      }, 800);
    }
  };

  return (
    <div className="p-4 sm:p-8 space-y-8 pb-28 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Settings & Architecture</h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          Database configuration, authorized provider details, and compliance settings
        </p>
      </div>

      {/* Supabase Database Status */}
      <section className="p-6 rounded-2xl bg-zinc-900/50 border border-white/5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-950/50 border border-purple-500/30 text-purple-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Supabase PostgreSQL Integration</h3>
              <p className="text-xs text-zinc-400">Persistent storage for user profiles, favorites, and playlists</p>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${
              isSupabaseConfigured
                ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30'
                : 'bg-purple-950/40 text-purple-300 border-purple-500/30'
            }`}
          >
            {isSupabaseConfigured ? 'Connected' : 'Local Storage Mode'}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-black/40 border border-white/5 text-xs text-zinc-300 space-y-2">
          <p>
            TuneFree automatically operates in <strong className="text-white">Local Storage Mode</strong> out of the box so you can search, play, favorite, and organize playlists immediately with instant persistence.
          </p>
          <p>
            To connect your live <strong className="text-purple-300">Supabase</strong> cloud project:
          </p>
          <ol className="list-decimal list-inside space-y-1 text-zinc-400 pl-1 font-mono text-[11px]">
            <li>Open your Supabase project dashboard.</li>
            <li>Run the SQL script located at <code className="text-purple-300">/supabase_schema.sql</code> in your Supabase SQL editor.</li>
            <li>Set <code className="text-purple-300">VITE_SUPABASE_URL</code> and <code className="text-purple-300">VITE_SUPABASE_ANON_KEY</code> in <code className="text-purple-300">.env</code>.</li>
          </ol>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopySchemaPath}
            className="py-2 px-3.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            {copiedSchema ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSchema ? 'Path Copied!' : 'Copy Schema Path (/supabase_schema.sql)'}</span>
          </button>
        </div>
      </section>

      {/* Music Providers Overview */}
      <section className="p-6 rounded-2xl bg-zinc-900/50 border border-white/5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-950/50 border border-indigo-500/30 text-indigo-400">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Music Provider Architecture</h3>
            <p className="text-xs text-zinc-400">Provider-based search abstraction (IMusicProvider)</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-white">Apple Music Catalog</span>
              <span className="px-2 py-0.5 bg-purple-950 text-purple-300 text-[10px] font-semibold rounded">Active</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Global multi-language catalog with rich metadata (600x600 artwork, artist, album) and legal 30-second audio previews.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-white">YouTube Official Player</span>
              <span className="px-2 py-0.5 bg-red-950 text-red-300 text-[10px] font-semibold rounded">Active</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Authorized full music video and audio streaming via official YouTube IFrame embed, fully respecting creator terms.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-white">Jamendo Music</span>
              <span className="px-2 py-0.5 bg-blue-950 text-blue-300 text-[10px] font-semibold rounded">Active</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Creative Commons & licensed independent artist catalog for indie tracks.
            </p>
          </div>
        </div>
      </section>

      {/* TuneFree Legal & Ethical Compliance */}
      <section className="p-6 rounded-2xl bg-zinc-900/50 border border-white/5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Legal & Compliance Policy</h3>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed">
          TuneFree does not download, scrape, reverse-engineer, re-host, or redistribute copyrighted audio.
          All music discovery is routed through official APIs, and all playback utilizes authorized preview streams
          or official embedded player widgets provided by YouTube and authorized partners.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-xs text-zinc-300">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Zero TuneFree banner or popup ads</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>No paid subscription paywalls</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Real songs only — no fake AI filler</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Multi-language catalog support</span>
          </div>
        </div>
      </section>

      {/* Storage Reset */}
      <section className="p-6 rounded-2xl bg-red-950/20 border border-red-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-white">Reset Local Data</h4>
          <p className="text-xs text-zinc-400 mt-0.5">Clear cached searches, playlists, and listening history stored locally.</p>
        </div>

        <button
          onClick={handleResetLocal}
          className="py-2.5 px-4 bg-red-600/80 hover:bg-red-600 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{clearedData ? 'Data Cleared!' : 'Clear All Data'}</span>
        </button>
      </section>
    </div>
  );
};
