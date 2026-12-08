import type { ThemeId } from '../types';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tagline: string;
  isDark: boolean;
  swatches: [string, string, string];
}

export const THEME_PRESETS: ThemeMeta[] = [
  {
    id: 'lavender-clay',
    name: 'Lavender Clay',
    tagline: 'Soft pastel & 3D clay',
    isDark: false,
    swatches: ['#9685E8', '#FAF7F5', '#FFD9D0'],
  },
  {
    id: 'mocha-cafe',
    name: 'Mocha Cafe',
    tagline: 'Warm latte & espresso',
    isDark: false,
    swatches: ['#6F4E37', '#FBF6EE', '#D2A376'],
  },
  {
    id: 'doodle-pop',
    name: 'Doodle Pop',
    tagline: 'Playful mint & ink',
    isDark: false,
    swatches: ['#D9F94C', '#E6F7F4', '#F59E0B'],
  },
  {
    id: 'cosmic-galaxy',
    name: 'Cosmic Galaxy',
    tagline: 'Starry purple nebula',
    isDark: true,
    swatches: ['#A855F7', '#130926', '#EC4899'],
  },
  {
    id: 'anime-flame',
    name: 'Anime Flame',
    tagline: 'Obsidian, fire & sky',
    isDark: true,
    swatches: ['#F97316', '#111318', '#38BDF8'],
  },
];

export function isDarkTheme(theme: ThemeId): boolean {
  return theme === 'cosmic-galaxy' || theme === 'anime-flame';
}
