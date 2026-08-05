import { Achievement, GameSettings, GameStats, DEFAULT_CUSTOM_CHAOS } from '../types';

const STORAGE_KEYS = {
  SETTINGS: 'twist_pong_settings',
  HIGH_SCORE: 'twist_pong_highscore',
  UNLOCKED_CHAPTER: 'twist_pong_chapter',
  ACHIEVEMENTS: 'twist_pong_achievements',
  STATS: 'twist_pong_stats',
};

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_win',
    title: 'First Twist Victory',
    description: 'Win your first match in any game mode.',
    icon: '🏆',
    unlocked: false,
  },
  {
    id: 'story_chapter_1',
    title: 'Rookie Graduate',
    description: 'Complete Chapter 1 of Story Mode.',
    icon: '🎓',
    unlocked: false,
  },
  {
    id: 'boss_slayer',
    title: 'Glitch King Defeated',
    description: 'Vanquish the Glitch King Boss entity.',
    icon: '⚡',
    unlocked: false,
  },
  {
    id: 'story_complete',
    title: 'Plot Master',
    description: 'Complete all 6 Chapters of Story Mode.',
    icon: '👑',
    unlocked: false,
  },
  {
    id: 'multi_ball_ace',
    title: 'Multitasker',
    description: 'Score a point while 3 or more balls are on field.',
    icon: '🌀',
    unlocked: false,
  },
  {
    id: 'laser_sniper',
    title: 'Laser Sniper',
    description: 'Stun an opponent paddle 5 times with laser beams.',
    icon: '🎯',
    unlocked: false,
  },
];

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  musicEnabled: true,
  soundVolume: 0.8,
  musicVolume: 0.7,
  language: 'en',
  coins: 100, // starting coins welcome bonus
  equippedSkinId: 'classic_cyan',
  ownedSkinIds: ['classic_cyan'],
  theme: 'space',
  touchSensitivity: 2,
  showMobileFrame: true,
  showMobileButtons: 'auto',
  mobileControlMode: 'drag_and_buttons',
  aiDifficulty: 'medium',
  twistFrequencySeconds: 12,
  targetGoals: 5,
  announcerEnabled: true,
  customChaos: DEFAULT_CUSTOM_CHAOS,
  lastDailyClaimDate: null,
  dailyStreak: 0,
  twistsEnabled: {
    gravity_well: true,
    multi_ball: true,
    paddle_split: true,
    portals: true,
    boss_fight: true,
    laser_cannon: true,
    bullet_time: true,
    inverted_controls: true,
    fog_of_war: true,
    pinball_bumpers: true,
    giant_ball: true,
    paddle_shrink: true,
    phantom_ball: true,
    rubber_band: true,
    arena_quake: true,
    duck_invasion: true,
    balloon_ball: true,
    magnetic_paddles: true,
    banana_peel: true,
    baby_mode: true,
    confused_ball: true,
    amazon_delivery: true,
    drama_mode: true,
  },
};

const memoryStore: Record<string, string> = {};

function safeGetItem(key: string): string | null {
  try {
    if ((window as any).CrazyGamesSDKInitialized && window.CrazyGames?.SDK?.data) {
      const cgVal = window.CrazyGames.SDK.data.getItem(key);
      if (cgVal !== null && cgVal !== undefined) return cgVal;
    }
  } catch {}
  try {
    return localStorage.getItem(key) ?? memoryStore[key] ?? null;
  } catch {
    return memoryStore[key] ?? null;
  }
}

function safeSetItem(key: string, value: string) {
  memoryStore[key] = value;
  try {
    if ((window as any).CrazyGamesSDKInitialized && window.CrazyGames?.SDK?.data) {
      window.CrazyGames.SDK.data.setItem(key, value);
    }
  } catch {}
  try {
    localStorage.setItem(key, value);
  } catch {
    // Memory store holds it safely during incognito session
  }
}

export function getStoredSettings(): GameSettings {
  try {
    const raw = safeGetItem(STORAGE_KEYS.SETTINGS);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // Fallback
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: GameSettings) {
  try {
    safeSetItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Fallback
  }
}

export function getHighScore(): number {
  try {
    const score = safeGetItem(STORAGE_KEYS.HIGH_SCORE);
    return score ? parseInt(score, 10) : 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(score: number): boolean {
  try {
    const current = getHighScore();
    if (score > current) {
      safeSetItem(STORAGE_KEYS.HIGH_SCORE, score.toString());
      return true; // New record
    }
  } catch {
    // Fallback
  }
  return false;
}

export function getUnlockedChapter(): number {
  try {
    const chap = safeGetItem(STORAGE_KEYS.UNLOCKED_CHAPTER);
    return chap ? parseInt(chap, 10) : 1;
  } catch {
    return 1;
  }
}

export function unlockChapter(chap: number) {
  try {
    const current = getUnlockedChapter();
    if (chap > current) {
      safeSetItem(STORAGE_KEYS.UNLOCKED_CHAPTER, chap.toString());
    }
  } catch {
    // Fallback
  }
}

export function getAchievements(): Achievement[] {
  try {
    const raw = safeGetItem(STORAGE_KEYS.ACHIEVEMENTS);
    if (raw) {
      const savedMap: Record<string, { unlocked: boolean; unlockedAt?: string }> = JSON.parse(raw);
      return INITIAL_ACHIEVEMENTS.map((ach) => ({
        ...ach,
        unlocked: savedMap[ach.id]?.unlocked || false,
        unlockedAt: savedMap[ach.id]?.unlockedAt,
      }));
    }
  } catch {
    // Fallback
  }
  return INITIAL_ACHIEVEMENTS;
}

export function unlockAchievement(id: string): Achievement | null {
  try {
    const list = getAchievements();
    const item = list.find((a) => a.id === id);
    if (item && !item.unlocked) {
      item.unlocked = true;
      item.unlockedAt = new Date().toLocaleDateString();

      const savedMap: Record<string, { unlocked: boolean; unlockedAt?: string }> = {};
      list.forEach((a) => {
        savedMap[a.id] = { unlocked: a.unlocked, unlockedAt: a.unlockedAt };
      });

      safeSetItem(STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(savedMap));
      return item;
    }
  } catch {
    // Fallback
  }
  return null;
}

export const DEFAULT_STATS: GameStats = {
  gamesPlayed: 0,
  wins: 0,
  goalsScored: 0,
  ballsHit: 0,
  chaosEventsSurvived: 0,
  secondsPlayed: 0,
};

export function getGameStats(): GameStats {
  try {
    const raw = safeGetItem(STORAGE_KEYS.STATS);
    if (raw) {
      return { ...DEFAULT_STATS, ...JSON.parse(raw) };
    }
  } catch {}
  return DEFAULT_STATS;
}

export function updateGameStats(delta: Partial<GameStats>) {
  try {
    const current = getGameStats();
    const updated: GameStats = {
      gamesPlayed: current.gamesPlayed + (delta.gamesPlayed || 0),
      wins: current.wins + (delta.wins || 0),
      goalsScored: current.goalsScored + (delta.goalsScored || 0),
      ballsHit: current.ballsHit + (delta.ballsHit || 0),
      chaosEventsSurvived: current.chaosEventsSurvived + (delta.chaosEventsSurvived || 0),
      secondsPlayed: current.secondsPlayed + (delta.secondsPlayed || 0),
    };
    safeSetItem(STORAGE_KEYS.STATS, JSON.stringify(updated));
    return updated;
  } catch {}
  return DEFAULT_STATS;
}
