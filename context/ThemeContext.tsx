import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Ctx { isDark: boolean; toggle: () => void }
const ThemeContext = createContext<Ctx>({ isDark: false, toggle: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('@theme').then(v => { if (v === 'dark') setIsDark(true); });
  }, []);

  const toggle = () =>
    setIsDark(prev => {
      const next = !prev;
      AsyncStorage.setItem('@theme', next ? 'dark' : 'light');
      return next;
    });

  return <ThemeContext.Provider value={{ isDark, toggle }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
