'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type DesignTheme = 'executive-precision' | 'commerce-rail';

interface ThemeContextType {
  theme: DesignTheme;
  setTheme: (theme: DesignTheme) => void;
  toggleTheme: () => void;
}

const defaultThemeContext: ThemeContextType = {
  theme: 'executive-precision',
  setTheme: () => {},
  toggleTheme: () => {},
};

const ThemeContext = createContext<ThemeContextType>(defaultThemeContext);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<DesignTheme>('executive-precision');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('nexora_theme') as DesignTheme;
    if (saved && (saved === 'executive-precision' || saved === 'commerce-rail')) {
      setThemeState(saved);
      document.documentElement.setAttribute('data-theme', saved);
    } else {
      document.documentElement.setAttribute('data-theme', 'executive-precision');
    }
    setMounted(true);
  }, []);

  const setTheme = (newTheme: DesignTheme) => {
    setThemeState(newTheme);
    localStorage.setItem('nexora_theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const toggleTheme = () => {
    const next = theme === 'executive-precision' ? 'commerce-rail' : 'executive-precision';
    setTheme(next);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      <div className={mounted ? '' : 'invisible'}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  return context || defaultThemeContext;
}
