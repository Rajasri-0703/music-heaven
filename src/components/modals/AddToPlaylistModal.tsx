import React, { useEffect, useState } from 'react';
import { Check, FolderPlus, ListMusic, Plus, X } from 'lucide-react';
import { storageService } from '../../services/storageService';
import { Playlist, Song } from '../../types/music';

interface AddToPlaylistModalProps {
  song: Song | null;
  isOpen: boolean;
  onClose: () => void;
  onAdded?: (playlistName: string) => void;
}

export const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({
  song,
  isOpen,
  onClose,
  onAdded,
}) => {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');
  const [addedPlaylists, setAddedPlaylists] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (isOpen && song) {
      loadPlaylists();
    }
  }, [isOpen, song]);

  const loadPlaylists = async () => {
    const list = await storageService.getPlaylists();
    setPlaylists(list);

    if (song) {
      const alreadyIn = new Set<string>();
      list.forEach((p) => {
        if (p.songs.some((s) => s.id === song.id)) {
          alreadyIn.add(p.id);
        }
      });
      setAddedPlaylists(alreadyIn);
    }
  };

  if (!isOpen || !song) return null;

  const handleToggleSongInPlaylist = async (playlist: Playlist) => {
    if (addedPlaylists.has(playlist.id)) {
      await storageService.removeSongFromPlaylist(playlist.id, song.id);
      setAddedPlaylists((prev) => {
        const next = new Set(prev);
        next.delete(playlist.id);
        return next;
      });
    } else {
      await storageService.addSongToPlaylist(playlist.id, song);
      setAddedPlaylists((prev) => new Set(prev).add(playlist.id));
      if (onAdded) onAdded(playlist.name);
    }
    loadPlaylists();
  };

  const handleCreateNewPlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;

    const created = await storageService.createPlaylist(
      newPlaylistName.trim(),
      newPlaylistDesc.trim(),
      song.artwork
    );
    await storageService.addSongToPlaylist(created.id, song);
    setNewPlaylistName('');
    setNewPlaylistDesc('');
    setIsCreatingNew(false);
    loadPlaylists();
    if (onAdded) onAdded(created.name);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md p-6 bg-[#111322] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5 pr-8">
          <img
            src={song.artwork}
            alt={song.title}
            className="w-12 h-12 rounded-lg object-cover shadow-md"
          />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-white truncate">Add to Playlist</h3>
            <p className="text-xs text-zinc-400 truncate">{song.title} • {song.artist}</p>
          </div>
        </div>

        {!isCreatingNew ? (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {playlists.length === 0 ? (
              <p className="text-xs text-zinc-400 py-4 text-center">No playlists yet. Create your first one!</p>
            ) : (
              playlists.map((playlist) => {
                const isSelected = addedPlaylists.has(playlist.id);
                return (
                  <button
                    key={playlist.id}
                    onClick={() => handleToggleSongInPlaylist(playlist)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-purple-950/40 border-purple-500/40 text-white'
                        : 'bg-zinc-900/60 border-white/5 text-zinc-300 hover:bg-zinc-800/80 hover:border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center text-zinc-400 flex-shrink-0">
                        <ListMusic className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-medium text-white truncate">{playlist.name}</p>
                        <p className="text-[11px] text-zinc-400">{playlist.songs.length} songs</p>
                      </div>
                    </div>

                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
                        isSelected
                          ? 'bg-purple-600 border-purple-500 text-white'
                          : 'border-zinc-600 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  </button>
                );
              })
            )}

            <button
              onClick={() => setIsCreatingNew(true)}
              className="w-full mt-3 py-2.5 px-4 bg-zinc-800/60 hover:bg-zinc-800 text-purple-400 border border-purple-500/20 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Playlist</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleCreateNewPlaylist} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Playlist Name</label>
              <input
                type="text"
                required
                autoFocus
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                placeholder="e.g. Chill Telugu Beats"
                className="w-full px-3 py-2 bg-zinc-900 border border-white/10 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Description (Optional)</label>
              <input
                type="text"
                value={newPlaylistDesc}
                onChange={(e) => setNewPlaylistDesc(e.target.value)}
                placeholder="My favorite tracks"
                className="w-full px-3 py-2 bg-zinc-900 border border-white/10 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCreatingNew(false)}
                className="flex-1 py-2 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 py-2 px-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>Create & Add</span>
              </button>
            </div>
          </form>
        )}

        <div className="mt-5 pt-3 border-t border-white/5 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
