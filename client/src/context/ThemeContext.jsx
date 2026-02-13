// ─── Theme Context ───────────────────────────────────────────────
// Manages the dark/light theme state across the app.
// Persists the user's preference to localStorage and syncs with
// their profile theme_pref setting on the server.
// ─────────────────────────────────────────────────────────────────

import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    const stored = localStorage.getItem('vs_theme');
    if (stored) return stored === 'dark';
    // Default to dark (the candlelight experience)
    return true;
  });

  // Persist theme changes
  useEffect(() => {
    localStorage.setItem('vs_theme', dark ? 'dark' : 'light');
    // Update CSS custom property on :root for global access
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }, [dark]);

  const toggle = useCallback(() => setDark((d) => !d), []);

  return (
    <ThemeContext.Provider value={{ dark, toggle, setDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
}
