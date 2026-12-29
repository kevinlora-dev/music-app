import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { Toaster } from 'sonner';

type Theme = 'light' | 'dark';
const storageKey = 'music-app-theme';
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* The theme still works when storage is unavailable. */ }
  return systemTheme.matches ? 'dark' : 'light';
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#081610' : '#faf8f5');
}

// Apply the preference before React renders the first screen.
applyTheme(readTheme());

const ThemeContext = createContext<{theme: Theme; toggleTheme: () => void} | null>(null);

export function ThemeProvider({children}: {children: ReactNode}) {
  const [theme, setTheme] = useState<Theme>(readTheme);
  useLayoutEffect(() => applyTheme(theme), [theme]);
  useEffect(() => {
    const sync = () => setTheme(readTheme());
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) sync();
    };
    systemTheme.addEventListener('change', sync);
    window.addEventListener('storage', onStorage);
    return () => {
      systemTheme.removeEventListener('change', sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(storageKey, next); } catch { /* Keep the current session usable. */ }
    setTheme(next);
  }

  return <ThemeContext.Provider value={{theme, toggleTheme}}>
    {children}
    <Toaster theme={theme} richColors position="top-center" />
  </ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('ThemeProvider is required');
  return context;
}
