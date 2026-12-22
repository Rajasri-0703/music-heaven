import React, { useState } from 'react';
import { BackgroundGlow } from './components/common/BackgroundGlow';
import { AddToPlaylistModal } from './components/modals/AddToPlaylistModal';
import { AuthModal } from './components/modals/AuthModal';
import { SongDetailModal } from './components/modals/SongDetailModal';
import { Header } from './components/navigation/Header';
import { MobileNavbar } from './components/navigation/MobileNavbar';
import { NavPage, Sidebar } from './components/navigation/Sidebar';
import { MusicPlayer } from './components/player/MusicPlayer';
import { AuthProvider } from './context/AuthContext';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import { HomePage } from './pages/HomePage';
import { LandingPage } from './pages/LandingPage';
import { LibraryPage } from './pages/LibraryPage';
import { LikedSongsPage } from './pages/LikedSongsPage';
import { PlaylistDetailPage } from './pages/PlaylistDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { SearchPage } from './pages/SearchPage';
import { SettingsPage } from './pages/SettingsPage';
import { storageService } from './services/storageService';
import { Playlist, Song } from './types/music';

const AppContent: React.FC = () => {
  const { currentSong } = usePlayer();

  // Navigation State
  const [currentPage, setCurrentPage] = useState<NavPage>('home');
  const [pageHistory, setPageHistory] = useState<NavPage[]>(['home']);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  // Search query transfer
  const [activeSearchQuery, setActiveSearchQuery] = useState<string>('');

  // Selected Playlist for detail view
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);

  // Modals
  const [detailSong, setDetailSong] = useState<Song | null>(null);
  const [playlistSong, setPlaylistSong] = useState<Song | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const navigateTo = (page: NavPage, data?: any) => {
    if (page === 'playlist_detail' && data) {
      setSelectedPlaylist(data);
    }
    const newHistory = pageHistory.slice(0, historyIndex + 1);
    newHistory.push(page);
    setPageHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      const prevIdx = historyIndex - 1;
      setHistoryIndex(prevIdx);
      setCurrentPage(pageHistory[prevIdx]);
    }
  };

  const handleForward = () => {
    if (historyIndex < pageHistory.length - 1) {
      const nextIdx = historyIndex + 1;
      setHistoryIndex(nextIdx);
      setCurrentPage(pageHistory[nextIdx]);
    }
  };

  const handleSearchFromHome = (query: string) => {
    setActiveSearchQuery(query);
    navigateTo('search');
  };

  const handleCreatePlaylist = async () => {
    const name = prompt('Enter a name for your new playlist:');
    if (name && name.trim()) {
      const created = await storageService.createPlaylist(name.trim());
      showToast(`Created playlist "${created.name}"`);
      navigateTo('playlist_detail', created);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#080811] text-zinc-100 flex flex-col font-sans selection:bg-purple-500 selection:text-white">
      {/* Background Ambient Glows */}
      <BackgroundGlow />

      {/* Main Layout Area */}
      <div className="relative z-10 flex flex-1 h-screen overflow-hidden">
        {/* Desktop Sidebar (hidden on landing page if requested, or present) */}
        {currentPage !== 'landing' && (
          <Sidebar
            currentPage={currentPage}
            onNavigate={navigateTo}
            onCreatePlaylist={handleCreatePlaylist}
          />
        )}

        {/* Content Column */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto">
          {/* Header */}
          {currentPage !== 'landing' && (
            <Header
              currentPage={currentPage}
              onNavigate={navigateTo}
              canGoBack={historyIndex > 0}
              onBack={handleBack}
              onForward={handleForward}
            />
          )}

          {/* Active Page View */}
          <main className="flex-1">
            {currentPage === 'landing' && (
              <LandingPage
                onStartListening={() => navigateTo('home')}
                onSelectSong={(song) => {
                  setDetailSong(song);
                }}
              />
            )}

            {currentPage === 'home' && (
              <HomePage
                onSearchQuery={handleSearchFromHome}
                onOpenDetails={(song) => setDetailSong(song)}
                onAddToPlaylist={(song) => setPlaylistSong(song)}
                onNavigateToLiked={() => navigateTo('liked')}
                onNavigateToLibrary={() => navigateTo('library')}
                onOpenPlaylist={(pl) => navigateTo('playlist_detail', pl)}
              />
            )}

            {currentPage === 'search' && (
              <SearchPage
                initialQuery={activeSearchQuery}
                onOpenDetails={(song) => setDetailSong(song)}
                onAddToPlaylist={(song) => setPlaylistSong(song)}
              />
            )}

            {currentPage === 'library' && (
              <LibraryPage
                onOpenPlaylist={(pl) => navigateTo('playlist_detail', pl)}
                onCreatePlaylist={handleCreatePlaylist}
                onNavigateToLiked={() => navigateTo('liked')}
                onOpenDetails={(song) => setDetailSong(song)}
                onAddToPlaylist={(song) => setPlaylistSong(song)}
              />
            )}

            {currentPage === 'liked' && (
              <LikedSongsPage
                onOpenDetails={(song) => setDetailSong(song)}
                onAddToPlaylist={(song) => setPlaylistSong(song)}
                onNavigateToSearch={() => navigateTo('search')}
              />
            )}

            {currentPage === 'recently_played' && (
              <LibraryPage
                onOpenPlaylist={(pl) => navigateTo('playlist_detail', pl)}
                onCreatePlaylist={handleCreatePlaylist}
                onNavigateToLiked={() => navigateTo('liked')}
                onOpenDetails={(song) => setDetailSong(song)}
                onAddToPlaylist={(song) => setPlaylistSong(song)}
              />
            )}

            {currentPage === 'playlist_detail' && selectedPlaylist && (
              <PlaylistDetailPage
                playlist={selectedPlaylist}
                onBack={() => navigateTo('library')}
                onOpenDetails={(song) => setDetailSong(song)}
                onAddToPlaylist={(song) => setPlaylistSong(song)}
                onPlaylistUpdated={() => {
                  storageService.getPlaylists().then((pls) => {
                    const found = pls.find((p) => p.id === selectedPlaylist.id);
                    if (found) setSelectedPlaylist(found);
                  });
                }}
                onNavigateToSearch={() => navigateTo('search')}
              />
            )}

            {currentPage === 'profile' && <ProfilePage />}

            {currentPage === 'settings' && <SettingsPage />}
          </main>
        </div>
      </div>

      {/* Persistent Music Player */}
      <MusicPlayer
        onOpenDetails={(song) => setDetailSong(song)}
        onAddToPlaylist={(song) => setPlaylistSong(song)}
      />

      {/* Mobile Bottom Navigation */}
      {currentPage !== 'landing' && (
        <MobileNavbar
          currentPage={currentPage}
          onNavigate={navigateTo}
          hasActivePlayer={Boolean(currentSong)}
        />
      )}

      {/* Modals */}
      <AuthModal />

      <AddToPlaylistModal
        song={playlistSong}
        isOpen={Boolean(playlistSong)}
        onClose={() => setPlaylistSong(null)}
        onAdded={(name) => showToast(`Added to "${name}"`)}
      />

      <SongDetailModal
        song={detailSong}
        isOpen={Boolean(detailSong)}
        onClose={() => setDetailSong(null)}
        onAddToPlaylist={(song) => setPlaylistSong(song)}
      />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 py-2.5 px-4 bg-purple-900/90 border border-purple-500/40 text-white text-xs font-semibold rounded-xl shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-200">
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <AppContent />
      </PlayerProvider>
    </AuthProvider>
  );
}
