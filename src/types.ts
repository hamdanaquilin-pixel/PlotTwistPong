declare global {
  interface Window {
    CrazyGames?: any;
  }
}

export type GameMode = 'arcade' | 'twoplayer' | 'online' | 'sandbox' | 'tutorial' | 'chaos';

export interface MultiplayerRoomState {
  code: string | null;
  role: 'player1' | 'player2' | null;
  status: 'idle' | 'connecting' | 'hosting' | 'joining' | 'waiting' | 'connected' | 'error' | 'matchmaking';
  errorMessage?: string;
}

export type AIDifficulty = 'super_easy' | 'easy' | 'medium' | 'hard' | 'impossible';

export type PlotTwistId =
  | 'gravity_well'
  | 'multi_ball'
  | 'paddle_split'
  | 'portals'
  | 'boss_fight'
  | 'laser_cannon'
  | 'bullet_time'
  | 'inverted_controls'
  | 'fog_of_war'
  | 'pinball_bumpers'
  | 'giant_ball'
  | 'paddle_shrink'
  | 'phantom_ball'
  | 'rubber_band'
  | 'arena_quake'
  | 'duck_invasion'
  | 'balloon_ball'
  | 'magnetic_paddles'
  | 'banana_peel'
  | 'baby_mode'
  | 'confused_ball'
  | 'amazon_delivery'
  | 'drama_mode';

export interface PlotTwist {
  id: PlotTwistId;
  name: string;
  tagline: string;
  storyLine: string;
  durationMs: number; // 0 for permanent until chapter end or round end
  color: string;
  iconName: string;
  description: string;
  category: 'physics' | 'balls' | 'paddles' | 'court' | 'combat';
}

export interface Ball {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  trail: { x: number; y: number; alpha: number }[];
  isSpecial?: boolean;
  warpCooldown?: number;
  recentWarpsCount?: number;
  lastWarpTime?: number;
}

export interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
  targetY: number;
  speed: number;
  score: number;
  color: string;
  isSplit?: boolean;
  hasLaser?: boolean;
  subPaddles?: { y: number; height: number }[];
  laserCooldown?: number;
  frozenMs?: number;
  slipMs?: number;
}

export interface Portal {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  radius: number;
  color: string;
  pulse: number;
}

export interface Bumper {
  type?: 'pinball' | 'duck' | 'banana' | 'box';
  vx?: number;
  vy?: number;
  x: number;
  y: number;
  radius: number;
  hits: number;
}

export interface LaserBeam {
  id: string;
  x: number;
  y: number;
  vx: number;
  owner: 'player1' | 'player2';
  color: string;
}

export interface BossEntity {
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  name: string;
  shootTimer: number;
  phase: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  alpha: number;
  shape?: 'circle' | 'square' | 'text';
  text?: string;
}

export interface StoryChapter {
  chapter: number;
  title: string;
  subtitle: string;
  opponentName: string;
  targetScore: number;
  aiDifficulty: AIDifficulty;
  initialTwist?: PlotTwistId;
  midGameTwists: { scoreTrigger: number; twistId: PlotTwistId; storyText: string }[];
  introDialog: { speaker: string; text: string; avatar: string }[];
  winDialog: { speaker: string; text: string; avatar: string }[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

import { Language } from './utils/i18n';

export type { Language };

export type GameTheme = 'space' | 'nature' | 'winter' | 'autumn';

export interface GameStats {
  gamesPlayed: number;
  wins: number;
  goalsScored: number;
  ballsHit: number;
  chaosEventsSurvived: number;
  secondsPlayed: number;
}

export type AnnouncerPersonality = 'classic' | 'sarcastic' | 'aggressive' | 'over_excited';

export interface CustomChaosConfig {
  gravity: number; // 0 to 200 (percent, default 100)
  wind: number; // -100 to 100 (percent, default 0)
  chaosSpeed: number; // 25 to 300 (percent meter rate, default 100)
  laserChance: number; // 0 to 100 (percent, default 50)
  portalChance: number; // 0 to 100 (percent, default 50)
  bossChance: number; // 0 to 100 (percent, default 30)
  maxBalls: number; // 2 to 10 (default 4)
}

export const DEFAULT_CUSTOM_CHAOS: CustomChaosConfig = {
  gravity: 100,
  wind: 0,
  chaosSpeed: 100,
  laserChance: 50,
  portalChance: 50,
  bossChance: 30,
  maxBalls: 4,
};

export interface GameSettings {
  playerName?: string;
  soundEnabled: boolean;
  musicEnabled: boolean;
  soundVolume: number; // 0 to 1
  musicVolume: number; // 0 to 1
  language: Language;
  coins: number;
  equippedSkinId: string;
  ownedSkinIds: string[];
  theme?: GameTheme;
  touchSensitivity: number; // 1 to 3
  showMobileFrame: boolean;
  showMobileButtons?: 'always' | 'auto' | 'off';
  mobileControlMode?: 'drag_and_buttons' | 'buttons_only' | 'drag_only';
  aiDifficulty: AIDifficulty;
  twistsEnabled: Record<PlotTwistId, boolean>;
  twistFrequencySeconds: number; // e.g., 12 seconds
  targetGoals: number; // default 5 (e.g. 3, 5, 7, 10, 15, 21)
  announcerEnabled: boolean; // default true
  announcerPersonality?: AnnouncerPersonality;
  customChaos?: CustomChaosConfig;
  lastDailyClaimDate: string | null; // ISO YYYY-MM-DD
  dailyStreak: number; // 0 to 7
}
