import { GameTheme } from '../types';

export interface ThemeConfig {
  id: GameTheme;
  name: string;
  icon: string;
  description: string;
  bgCanvas: string;
  gridColor: string;
  netColor: string;
  p1Color: string;
  p2Color: string;
  ballColor: string;
  particleType: 'stars' | 'leaves' | 'snow' | 'embers';
  menuOverlayGradient: string;
  headerAccent: string;
}

export const GAME_THEMES: Record<GameTheme, ThemeConfig> = {
  space: {
    id: 'space',
    name: 'Cyber Space',
    icon: '🌌',
    description: 'Neon stars, deep slate void & glowing cyber laser fields.',
    bgCanvas: '#090d16',
    gridColor: '#1e293b',
    netColor: '#334155',
    p1Color: '#38bdf8',
    p2Color: '#fb7185',
    ballColor: '#ffffff',
    particleType: 'stars',
    menuOverlayGradient: 'from-slate-950/80 via-slate-900/80 to-slate-950/90',
    headerAccent: 'text-cyan-400',
  },
  nature: {
    id: 'nature',
    name: 'Nature Grove',
    icon: '🌿',
    description: 'Emerald moss pitch, glowing fireflies & forest canopy vibes.',
    bgCanvas: '#041f16',
    gridColor: '#064e3b',
    netColor: '#059669',
    p1Color: '#34d399',
    p2Color: '#fbbf24',
    ballColor: '#fef08a',
    particleType: 'leaves',
    menuOverlayGradient: 'from-emerald-950/85 via-slate-950/85 to-emerald-950/90',
    headerAccent: 'text-emerald-400',
  },
  winter: {
    id: 'winter',
    name: 'Frosted Winter',
    icon: '❄️',
    description: 'Frozen ice rink, fluttering snowflakes & sub-zero aurora lights.',
    bgCanvas: '#081a2e',
    gridColor: '#1e3a5f',
    netColor: '#38bdf8',
    p1Color: '#67e8f9',
    p2Color: '#c084fc',
    ballColor: '#f0f9ff',
    particleType: 'snow',
    menuOverlayGradient: 'from-sky-950/85 via-slate-950/85 to-indigo-950/90',
    headerAccent: 'text-sky-300',
  },
  autumn: {
    id: 'autumn',
    name: 'Autumn Harvest',
    icon: '🍂',
    description: 'Warm crimson woods, falling autumn leaves & ember glow pitch.',
    bgCanvas: '#1c0d08',
    gridColor: '#451a03',
    netColor: '#d97706',
    p1Color: '#f97316',
    p2Color: '#e11d48',
    ballColor: '#fef08a',
    particleType: 'embers',
    menuOverlayGradient: 'from-amber-950/85 via-slate-950/85 to-red-950/90',
    headerAccent: 'text-amber-400',
  },
};

export function getThemeConfig(themeId?: GameTheme | string): ThemeConfig {
  if (themeId && themeId in GAME_THEMES) {
    return GAME_THEMES[themeId as GameTheme];
  }
  return GAME_THEMES.space;
}
