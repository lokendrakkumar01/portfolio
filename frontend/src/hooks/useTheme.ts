import { useState, useEffect } from 'react';

export type Theme = 'light' | 'dark';
export type ThemePalette = 'ocean' | 'neutral' | 'forest' | 'berry';

export const themePalettes: { id: ThemePalette; name: string; colors: string[] }[] = [
  { id: 'ocean', name: 'Ocean', colors: ['#255F7D', '#37A6A4', '#55C99A', '#7CEB9D', '#C8F4D1'] },
  { id: 'neutral', name: 'Warm Neutral', colors: ['#D9D2CC', '#F2F1EF', '#D9B18E', '#A67564', '#723E31'] },
  { id: 'forest', name: 'Forest', colors: ['#183D35', '#2C6E57', '#57A773', '#9DCB8B', '#E4EED8'] },
  { id: 'berry', name: 'Berry', colors: ['#42243C', '#794267', '#B86686', '#E2A0A3', '#F5E3D7'] },
];

const isThemePalette = (value: string | null): value is ThemePalette =>
  themePalettes.some((palette) => palette.id === value);

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [palette, setPalette] = useState<ThemePalette>(() => {
    const stored = localStorage.getItem('theme-palette');
    return isThemePalette(stored) ? stored : 'ocean';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-palette', palette);
    localStorage.setItem('theme', theme);
    localStorage.setItem('theme-palette', palette);
  }, [theme, palette]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  const selectPalette = (nextPalette: ThemePalette) => setPalette(nextPalette);

  return { theme, toggleTheme, palette, selectPalette };
};
