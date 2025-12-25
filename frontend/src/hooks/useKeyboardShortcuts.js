import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const shortcuts = {
  'd': '/dashboard',
  'o': '/option-chain/NIFTY',
  's': '/scanner',
  'p': '/positions',
  'w': '/watchlist',
  'a': '/alerts',
  'c': '/calculator',
  'j': '/journal',
  'b': '/broker-settings',
};

export function useKeyboardShortcuts() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.target.tagName === 'INPUT' || 
          event.target.tagName === 'TEXTAREA' || 
          event.target.tagName === 'SELECT') {
        return;
      }

      if (event.altKey && shortcuts[event.key.toLowerCase()]) {
        event.preventDefault();
        navigate(shortcuts[event.key.toLowerCase()]);
      }

      if (event.key === '?' && event.shiftKey) {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent('showShortcuts'));
      }

      if (event.key === 'Escape') {
        window.dispatchEvent(new CustomEvent('closeModal'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);
}

export const shortcutsList = [
  { key: 'Alt + D', action: 'Go to Dashboard' },
  { key: 'Alt + O', action: 'Go to Option Chain' },
  { key: 'Alt + S', action: 'Go to Scanner' },
  { key: 'Alt + P', action: 'Go to Positions' },
  { key: 'Alt + W', action: 'Go to Watchlist' },
  { key: 'Alt + A', action: 'Go to Alerts' },
  { key: 'Alt + C', action: 'Go to Calculator' },
  { key: 'Alt + J', action: 'Go to Journal' },
  { key: 'Alt + B', action: 'Go to Broker Settings' },
  { key: 'Shift + ?', action: 'Show Shortcuts' },
  { key: 'Escape', action: 'Close Modal' },
];

export default useKeyboardShortcuts;
