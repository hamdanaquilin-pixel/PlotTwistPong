export interface PaddleSkin {
  id: string;
  name: string;
  price: number;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  category: 'basic' | 'neon' | 'elemental' | 'cosmic' | 'legend';
  description: string;
  icon: string;
}

export const PADDLE_SKINS: PaddleSkin[] = [
  {
    id: 'classic_cyan',
    name: 'Classic Cyber',
    price: 0,
    primaryColor: '#38bdf8',
    secondaryColor: '#0284c7',
    glowColor: '#38bdf8',
    category: 'basic',
    description: 'The iconic blue cyber paddle engineered for high-velocity deflection.',
    icon: '⚡',
  },
  {
    id: 'golden_champion',
    name: 'Golden Champion',
    price: 250,
    primaryColor: '#fbbf24',
    secondaryColor: '#d97706',
    glowColor: '#f59e0b',
    category: 'neon',
    description: 'Forged from radiant gold for victorious champions of the court.',
    icon: '🏆',
  },
  {
    id: 'lava_blaze',
    name: 'Lava Blaze',
    price: 400,
    primaryColor: '#f87171',
    secondaryColor: '#dc2626',
    glowColor: '#ef4444',
    category: 'elemental',
    description: 'Superheated magma core emitting searing heat waves on impact.',
    icon: '🔥',
  },
  {
    id: 'quantum_void',
    name: 'Quantum Void',
    price: 600,
    primaryColor: '#c084fc',
    secondaryColor: '#7e22ce',
    glowColor: '#a855f7',
    category: 'cosmic',
    description: 'Harnesses dark matter to distort spacetime trajectories.',
    icon: '🌌',
  },
  {
    id: 'cyber_matrix',
    name: 'Matrix Code',
    price: 800,
    primaryColor: '#4ade80',
    secondaryColor: '#15803d',
    glowColor: '#22c55e',
    category: 'neon',
    description: 'Digital grid streams encoded with hyper-reactive subroutines.',
    icon: '💻',
  },
  {
    id: 'dragon_breath',
    name: 'Dragon Fire',
    price: 1200,
    primaryColor: '#fb7185',
    secondaryColor: '#9f1239',
    glowColor: '#f43f5e',
    category: 'elemental',
    description: 'Imbued with ancient dragon embers that burn through defenses.',
    icon: '🐉',
  },
  {
    id: 'rainbow_prism',
    name: 'Rainbow Spectrum',
    price: 1800,
    primaryColor: '#ec4899',
    secondaryColor: '#06b6d4',
    glowColor: '#f472b6',
    category: 'cosmic',
    description: 'Reflects full chromatic light waves in breathtaking luminescence.',
    icon: '🌈',
  },
  {
    id: 'celestial_aegis',
    name: 'Celestial Aegis',
    price: 2500,
    primaryColor: '#e0e7ff',
    secondaryColor: '#6366f1',
    glowColor: '#818cf8',
    category: 'legend',
    description: 'Legendary starlight barrier. Exclusive Day 7 reward or master shop purchase.',
    icon: '👑',
  },
];

export function getSkinById(id: string): PaddleSkin {
  return PADDLE_SKINS.find((s) => s.id === id) || PADDLE_SKINS[0];
}
