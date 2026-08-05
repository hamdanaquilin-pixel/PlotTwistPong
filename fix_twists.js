const fs = require('fs');
let code = fs.readFileSync('src/utils/twists.ts', 'utf8');

const newTwists = `
  duck_invasion: {
    id: 'duck_invasion',
    name: 'Duck Invasion',
    tagline: 'Quack Quack!',
    storyLine: 'PLOT TWIST: Rubber ducks are floating across the arena!',
    durationMs: 12000,
    color: '#fbbf24', // amber-400
    iconName: 'Bird', // Bird icon from lucide
    description: 'Rubber ducks start floating across the arena. The ball bounces off them. Quack!',
    category: 'court',
  },
  balloon_ball: {
    id: 'balloon_ball',
    name: 'Balloon Ball',
    tagline: 'Helium Leak!',
    storyLine: 'PLOT TWIST: The ball suddenly behaves like a helium balloon!',
    durationMs: 10000,
    color: '#ef4444', // red-500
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
    color: '#3b82f6', // blue-500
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
    color: '#eab308', // yellow-500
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
    color: '#f472b6', // pink-400
    iconName: 'Baby', // or Smile
    description: 'Adorable faces, tiny squeaky sounds, soft music. Then... back to chaos.',
    category: 'physics',
  },
  confused_ball: {
    id: 'confused_ball',
    name: 'Confused Ball',
    tagline: 'Wait, where was I going?',
    storyLine: 'PLOT TWIST: The ball completely forgot where it was going!',
    durationMs: 12000,
    color: '#a855f7', // purple-500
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
    color: '#06b6d4', // cyan-500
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
    color: '#9f1239', // rose-900
    iconName: 'Film',
    description: 'When the ball gets hit, everything goes into slow motion and opera music plays.',
    category: 'physics',
  },
};`;

code = code.replace('};', newTwists);
fs.writeFileSync('src/utils/twists.ts', code);
