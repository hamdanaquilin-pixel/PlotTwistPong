import { PlotTwist, PlotTwistId, CustomChaosConfig } from '../types';

export const PLOT_TWISTS: Record<PlotTwistId, PlotTwist> = {
  gravity_well: {
    id: 'gravity_well',
    name: 'Gravity Collapse',
    tagline: 'Singularity Detected!',
    storyLine: 'ALERT: A rogue miniature black hole has spawned in mid-court! Watch your balls bend!',
    durationMs: 12000,
    color: '#a855f7', // purple
    iconName: 'Orbit',
    description: 'A gravitational vortex in the center of the court curves all ball trajectories!',
    category: 'physics',
  },
  multi_ball: {
    id: 'multi_ball',
    name: 'Multi-Ball Mayhem',
    tagline: 'Quantum Duplication!',
    storyLine: 'PLOT TWIST: The ball has cloned itself into a hyper-active swarm!',
    durationMs: 14000,
    color: '#3b82f6', // blue
    iconName: 'Boxes',
    description: 'Splits the ball into 5 chaotic fast-moving sub-balls!',
    category: 'balls',
  },
  paddle_split: {
    id: 'paddle_split',
    name: 'Paddle Fracture',
    tagline: 'Structural Failure!',
    storyLine: 'PLOT TWIST: Your paddle snapped in half! Guard both ends!',
    durationMs: 10000,
    color: '#ef4444', // red
    iconName: 'Scissors',
    description: 'Paddles fracture into two small separated paddles with a open middle gap!',
    category: 'paddles',
  },
  portals: {
    id: 'portals',
    name: 'Space-Time Portals',
    tagline: 'Portal Gun Engaged!',
    storyLine: 'PLOT TWIST: Interdimensional wormholes have breached the arena!',
    durationMs: 15000,
    color: '#10b981', // green
    iconName: 'Radio',
    description: 'Pair of connected portals spawn on court. Balls entering one shoot out the other!',
    category: 'court',
  },
  boss_fight: {
    id: 'boss_fight',
    name: 'Glitch Core Invasion',
    tagline: 'Rogue AI Boss Spawned!',
    storyLine: 'INTERRUPT: The Glitch King has hijacked the match net! Destroy its shield!',
    durationMs: 0, // lasts until boss defeated
    color: '#f59e0b', // amber
    iconName: 'Skull',
    description: 'A giant arcade boss entity spawns in the net firing laser blasts at both players!',
    category: 'combat',
  },
  laser_cannon: {
    id: 'laser_cannon',
    name: 'Laser Cannons Loaded',
    tagline: 'Paddles Armed!',
    storyLine: 'PLOT TWIST: Defense systems activated! Fire lasers to freeze opponent paddles!',
    durationMs: 12000,
    color: '#ec4899', // pink
    iconName: 'Zap',
    description: 'Paddles get mounted laser blasters! Shoot to temporarily stun the rival paddle!',
    category: 'combat',
  },
  bullet_time: {
    id: 'bullet_time',
    name: 'Matrix Bullet Time',
    tagline: 'Chrono Dilator Active!',
    storyLine: 'PLOT TWIST: Time has slowed down to a cinematic crawl!',
    durationMs: 8000,
    color: '#06b6d4', // cyan
    iconName: 'Clock',
    description: 'Slowing down game speed with high-precision particle trails!',
    category: 'physics',
  },
  inverted_controls: {
    id: 'inverted_controls',
    name: 'Mind Flip',
    tagline: 'Controls Inverted!',
    storyLine: 'PLOT TWIST: Magnetic polarization flipped! Up is Down, Down is Up!',
    durationMs: 8000,
    color: '#8b5cf6', // violet
    iconName: 'RotateCcw',
    description: 'Paddle controls reverse directions temporarily!',
    category: 'paddles',
  },
  fog_of_war: {
    id: 'fog_of_war',
    name: 'Shadow Zone',
    tagline: 'Radar Blackout!',
    storyLine: 'PLOT TWIST: Dense cyber smoke blankets the center net!',
    durationMs: 12000,
    color: '#64748b', // slate
    iconName: 'EyeOff',
    description: 'Center field is hidden under smoke. You only see the ball when it approaches!',
    category: 'court',
  },
  pinball_bumpers: {
    id: 'pinball_bumpers',
    name: 'Pinball Bumper Frenzy',
    tagline: 'Retro Arcade Bumpers!',
    storyLine: 'PLOT TWIST: High-velocity spring bumpers spawned in mid-air!',
    durationMs: 15000,
    color: '#f97316', // orange
    iconName: 'Disc',
    description: 'Bouncy pinball bumpers spawn around the net, flinging balls unpredictably!',
    category: 'court',
  },
  giant_ball: {
    id: 'giant_ball',
    name: 'Mega-Wrecking Ball',
    tagline: 'Massive Size Increase!',
    storyLine: 'PLOT TWIST: The ball inflated to 10x its original size!',
    durationMs: 10000,
    color: '#eab308', // yellow
    iconName: 'Maximize2',
    description: 'Huge beachball-sized Pong ball with high momentum and screen shake on hit!',
    category: 'balls',
  },
  paddle_shrink: {
    id: 'paddle_shrink',
    name: 'Micro Paddle Swap',
    tagline: 'Target Shrinkage!',
    storyLine: 'PLOT TWIST: Paddles shrank down to matchstick size!',
    durationMs: 9000,
    color: '#14b8a6', // teal
    iconName: 'Minimize2',
    description: 'Both paddles shrink down to micro size, testing pin-point precision!',
    category: 'paddles',
  },
  phantom_ball: {
    id: 'phantom_ball',
    name: 'Phantom Ghost Ball',
    tagline: 'Cloaking Tech Activated!',
    storyLine: 'PLOT TWIST: The ball vanishes into ghost mode, leaving only a faint energy trail!',
    durationMs: 8000,
    color: '#a855f7', // purple
    iconName: 'EyeOff',
    description: 'The ball disappears for 2 seconds, leaving only its trail before reappearing!',
    category: 'balls',
  },
  rubber_band: {
    id: 'rubber_band',
    name: 'Rubber Band Handicap',
    tagline: 'Underdog Elasticity!',
    storyLine: 'PLOT TWIST: The leader paddle shrinks while the trailing player paddle expands!',
    durationMs: 12000,
    color: '#f43f5e', // rose
    iconName: 'Scaling',
    description: 'The leader paddle gets smaller while the losing paddle expands!',
    category: 'paddles',
  },
  arena_quake: {
    id: 'arena_quake',
    name: 'Arena Quake',
    tagline: 'Seismic Disturbance!',
    storyLine: 'PLOT TWIST: Massive shockwaves rattle the court arena!',
    durationMs: 7000,
    color: '#f59e0b', // amber
    iconName: 'Activity',
    description: 'The camera and arena shake violently!',
    category: 'physics',
  },

  duck_invasion: {
    id: 'duck_invasion',
    name: 'Duck Invasion',
    tagline: 'Quack Quack!',
    storyLine: 'PLOT TWIST: Rubber ducks are floating across the arena!',
    durationMs: 12000,
    color: '#fbbf24', // amber-400
    iconName: 'Bird', 
    description: 'Rubber ducks start floating across the arena. The ball bounces off them. Quack!',
    category: 'court',
  },
  balloon_ball: {
    id: 'balloon_ball',
    name: 'Balloon Ball',
    tagline: 'Helium Leak!',
    storyLine: 'PLOT TWIST: The ball suddenly behaves like a helium balloon!',
    durationMs: 10000,
    color: '#ef4444', 
    iconName: 'Wind', 
    description: 'The ball floats upward and moves unpredictably like a helium balloon!',
    category: 'balls',
  },
  magnetic_paddles: {
    id: 'magnetic_paddles',
    name: 'Magnetic Paddles',
    tagline: 'Polarity Shift!',
    storyLine: 'PLOT TWIST: Paddles are now magnets! They attract and repel the ball!',
    durationMs: 12000,
    color: '#3b82f6', 
    iconName: 'Magnet',
    description: 'Each paddle becomes a magnet. Sometimes the ball gets attracted... Sometimes repelled.',
    category: 'paddles',
  },
  banana_peel: {
    id: 'banana_peel',
    name: 'Banana Peel',
    tagline: 'Slippery When Wet!',
    storyLine: 'PLOT TWIST: A banana peel randomly appeared on the court!',
    durationMs: 12000,
    color: '#eab308', 
    iconName: 'AlertTriangle',
    description: 'A banana peel randomly appears. Touch it... Your paddle slips for 3 seconds.',
    category: 'court',
  },
  baby_mode: {
    id: 'baby_mode',
    name: 'Baby Mode',
    tagline: 'Goo Goo Ga Ga!',
    storyLine: 'PLOT TWIST: Everything becomes adorable... for now.',
    durationMs: 15000,
    color: '#f472b6', 
    iconName: 'Baby', 
    description: 'Adorable faces, tiny squeaky sounds, soft music. Then... back to chaos.',
    category: 'physics',
  },
  confused_ball: {
    id: 'confused_ball',
    name: 'Confused Ball',
    tagline: 'Wait, where was I going?',
    storyLine: 'PLOT TWIST: The ball completely forgot where it was going!',
    durationMs: 12000,
    color: '#a855f7', 
    iconName: 'HelpCircle',
    description: 'Every few seconds, the ball instantly changes direction randomly.',
    category: 'balls',
  },
  amazon_delivery: {
    id: 'amazon_delivery',
    name: 'Amazon Delivery',
    tagline: 'Prime Shipping!',
    storyLine: 'PLOT TWIST: A delivery truck drives across and drops random boxes!',
    durationMs: 12000,
    color: '#06b6d4', 
    iconName: 'Truck',
    description: 'A delivery truck drives across the net and drops obstacle boxes!',
    category: 'court',
  },
  drama_mode: {
    id: 'drama_mode',
    name: 'Drama Mode',
    tagline: 'Cinematic Climax!',
    storyLine: 'PLOT TWIST: Everything goes into slow motion with dramatic opera music!',
    durationMs: 12000,
    color: '#9f1239', 
    iconName: 'Film',
    description: 'When the ball gets hit, everything goes into slow motion and opera music plays.',
    category: 'physics',
  },
};

export function getRandomTwist(
  enabledTwists?: Record<PlotTwistId, boolean>,
  customChaos?: CustomChaosConfig
): PlotTwist {
  const allIds = Object.keys(PLOT_TWISTS) as PlotTwistId[];
  let availableIds = enabledTwists
    ? allIds.filter((id) => enabledTwists[id] !== false)
    : allIds;

  if (customChaos) {
    if (customChaos.laserChance === 0) {
      availableIds = availableIds.filter((id) => id !== 'laser_cannon');
    }
    if (customChaos.portalChance === 0) {
      availableIds = availableIds.filter((id) => id !== 'portals');
    }
    if (customChaos.bossChance === 0) {
      availableIds = availableIds.filter((id) => id !== 'boss_fight');
    }

    // Build weighted pool for boosted options
    const pool: PlotTwistId[] = [];
    availableIds.forEach((id) => {
      let weight = 1;
      if (id === 'laser_cannon') {
        weight = Math.max(1, Math.round(customChaos.laserChance / 30));
      } else if (id === 'portals') {
        weight = Math.max(1, Math.round(customChaos.portalChance / 30));
      } else if (id === 'boss_fight') {
        weight = Math.max(1, Math.round(customChaos.bossChance / 25));
      }
      for (let i = 0; i < weight; i++) {
        pool.push(id);
      }
    });

    if (pool.length > 0) {
      const randomId = pool[Math.floor(Math.random() * pool.length)];
      return PLOT_TWISTS[randomId];
    }
  }

  const validIds = availableIds.length > 0 ? availableIds : allIds;
  const randomId = validIds[Math.floor(Math.random() * validIds.length)];
  return PLOT_TWISTS[randomId];
}
