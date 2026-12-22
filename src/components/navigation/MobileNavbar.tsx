import React from 'react';
import { Heart, Home, ListMusic, Search, User } from 'lucide-react';
import { NavPage } from './Sidebar';

interface MobileNavbarProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  hasActivePlayer: boolean;
}

export const MobileNavbar: React.FC<MobileNavbarProps> = ({
  currentPage,
  onNavigate,
  hasActivePlayer,
}) => {
  const items = [
    { id: 'home' as NavPage, label: 'Home', icon: Home },
    { id: 'search' as NavPage, label: 'Search', icon: Search },
    { id: 'library' as NavPage, label: 'Library', icon: ListMusic },
    { id: 'liked' as NavPage, label: 'Liked', icon: Heart },
    { id: 'profile' as NavPage, label: 'Profile', icon: User },
  ];

  return (
    <nav
      className={`md:hidden fixed left-0 right-0 z-30 bg-[#0c0d18]/95 border-t border-white/10 backdrop-blur-xl px-2 py-1.5 transition-all ${
        hasActivePlayer ? 'bottom-20' : 'bottom-0'
      }`}
    >
      <div className="flex items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
                isActive ? 'text-purple-400 font-semibold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="text-[10px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
