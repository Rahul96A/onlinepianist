'use client';

import { useEffect } from 'react';
import { usePianoStore } from '@/store/piano-store';

export default function ThemeSync() {
  const { theme, setTheme } = usePianoStore();

  // Sync theme from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('piano-theme') as 'light' | 'dark' | null;
    if (saved) {
      setTheme(saved);
    }
  }, [setTheme]);

  // Sync theme to DOM
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('piano-theme', theme);
  }, [theme]);

  return null;
}
