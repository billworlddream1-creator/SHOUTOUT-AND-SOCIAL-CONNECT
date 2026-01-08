
import { useEffect } from 'react';
import { AppView } from '../types';

interface ShortcutConfig {
  onNavigate: (view: AppView) => void;
  onToggleTheme: () => void;
  onLogout: () => void;
  onToggleSidebar: () => void;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onCloseModals: () => void;
}

export const useKeyboardShortcuts = (config: ShortcutConfig) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Use Alt key as the primary modifier for global navigation
      if (e.altKey && !e.shiftKey) {
        switch (e.key.toLowerCase()) {
          case 'd':
            e.preventDefault();
            config.onNavigate(AppView.DASHBOARD);
            break;
          case 'v':
            e.preventDefault();
            config.onNavigate(AppView.MEETING);
            break;
          case 'c':
            e.preventDefault();
            config.onNavigate(AppView.CHAT);
            break;
          case 's':
            e.preventDefault();
            config.onNavigate(AppView.SOCIAL);
            break;
          case 't':
            e.preventDefault();
            config.onToggleTheme();
            break;
          case 'h':
            e.preventDefault();
            config.onToggleSidebar();
            break;
          case 'l':
            e.preventDefault();
            config.onLogout();
            break;
        }
      }

      // Handle Escape for modals
      if (e.key === 'Escape') {
        config.onCloseModals();
      }

      // Contextual shortcuts (e.g., inside meetings)
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'm') {
          e.preventDefault();
          config.onToggleMute();
        }
        if (e.key === 'e') {
          e.preventDefault();
          config.onToggleVideo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [config]);
};
