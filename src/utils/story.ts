import { StoryChapter } from '../types';

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    chapter: 1,
    title: 'Chapter 1: The Rookie Tournament',
    subtitle: 'Welcome to Neo-Pong Arena',
    opponentName: 'Bot Alpha 9000',
    targetScore: 5,
    aiDifficulty: 'easy',
    midGameTwists: [
      {
        scoreTrigger: 2,
        twistId: 'giant_ball',
        storyText: 'Bot Alpha: "Initiating emergency protocol! Inflation activated!"',
      },
      {
        scoreTrigger: 4,
        twistId: 'multi_ball',
        storyText: 'Announcer: "PLOT TWIST! Quantum duplication engaged! Protect your goal!"',
      },
    ],
    introDialog: [
      {
        speaker: 'Ref Bot 3000',
        text: 'Welcome challenger! Today you step into the Plot Twist Pong Circuit. Rules are simple: hit the ball back... and expect the unexpected!',
        avatar: '🤖',
      },
      {
        speaker: 'Bot Alpha 9000',
        text: 'Beep boop! My paddle is 99.9% optimized for victory. Prepare for defeat, human!',
        avatar: '👾',
      },
    ],
    winDialog: [
      {
        speaker: 'Bot Alpha 9000',
        text: 'System overload... How did you handle that giant ball?! Impressive work, cadet!',
        avatar: '👾',
      },
      {
        speaker: 'Ref Bot 3000',
        text: 'Congratulations! You unlocked Chapter 2: The Gravity Anomaly!',
        avatar: '🏆',
      },
    ],
  },
  {
    chapter: 2,
    title: 'Chapter 2: The Gravity Vortex',
    subtitle: 'Deep Space Sector 7',
    opponentName: 'Captain Pulsar',
    targetScore: 7,
    aiDifficulty: 'medium',
    initialTwist: 'gravity_well',
    midGameTwists: [
      {
        scoreTrigger: 3,
        twistId: 'portals',
        storyText: 'Captain Pulsar: "Wormholes detected! Warp speed ahead!"',
      },
      {
        scoreTrigger: 5,
        twistId: 'bullet_time',
        storyText: 'Narrator: "PLOT TWIST! Time bends around the gravitational core!"',
      },
    ],
    introDialog: [
      {
        speaker: 'Captain Pulsar',
        text: 'Ah, fresh starship fuel! You dare challenge me in my zero-gravity zone?',
        avatar: '👨‍🚀',
      },
      {
        speaker: 'Ref Bot 3000',
        text: 'Warning! The field gravitons are completely unstable here. Curve your shots wisely!',
        avatar: '🤖',
      },
    ],
    winDialog: [
      {
        speaker: 'Captain Pulsar',
        text: 'Incredible curve shots! My navigational instruments are blown to pieces!',
        avatar: '👨‍🚀',
      },
      {
        speaker: 'Ref Bot 3000',
        text: 'Next stop... Chapter 3: The Glitch King Awakens!',
        avatar: '⚡',
      },
    ],
  },
  {
    chapter: 3,
    title: 'Chapter 3: The Glitch King',
    subtitle: 'Boss Encounter in Cyberspace',
    opponentName: 'Glitch Core AI',
    targetScore: 7,
    aiDifficulty: 'medium',
    initialTwist: 'boss_fight',
    midGameTwists: [
      {
        scoreTrigger: 3,
        twistId: 'laser_cannon',
        storyText: 'System Alert: "Defensive blasters mounted on paddles! Blast the Boss Core!"',
      },
      {
        scoreTrigger: 6,
        twistId: 'paddle_split',
        storyText: 'Glitch King: "FEEL THE CORRUPTION! Fracture your defense!"',
      },
    ],
    introDialog: [
      {
        speaker: 'Glitch King',
        text: '01001000 01001111 01010111... I HAVE HIJACKED THE ARENA NET! You shall not pass!',
        avatar: '👿',
      },
      {
        speaker: 'Ref Bot 3000',
        text: 'DANGER! Destroy the center Boss Core by bouncing balls and laser beams into it!',
        avatar: '🚨',
      },
    ],
    winDialog: [
      {
        speaker: 'Glitch King',
        text: 'NOOO! MY SYSTEM KERNEL HAS BEEN PURGED! *EXPLOSION*',
        avatar: '💥',
      },
      {
        speaker: 'Ref Bot 3000',
        text: 'Heroic victory! You saved the Pong Multiverse from corruption!',
        avatar: '👑',
      },
    ],
  },
  {
    chapter: 4,
    title: 'Chapter 4: Pinball Pinball Pinball!',
    subtitle: 'The Carnival Dimension',
    opponentName: 'Jester Arcade',
    targetScore: 7,
    aiDifficulty: 'hard',
    initialTwist: 'pinball_bumpers',
    midGameTwists: [
      {
        scoreTrigger: 3,
        twistId: 'inverted_controls',
        storyText: 'Jester Arcade: "Hahaha! Try steering upside down!"',
      },
      {
        scoreTrigger: 5,
        twistId: 'multi_ball',
        storyText: 'Jester Arcade: "More balls for the pinball circus!"',
      },
    ],
    introDialog: [
      {
        speaker: 'Jester Arcade',
        text: 'Step right up! Welcome to the wildest pinball carnival in the galaxy!',
        avatar: '🎪',
      },
      {
        speaker: 'Ref Bot 3000',
        text: 'Watch out for spring bumpers! They accelerate the ball to extreme velocities!',
        avatar: '🤖',
      },
    ],
    winDialog: [
      {
        speaker: 'Jester Arcade',
        text: 'Bravo! Superb reflections! You master the bounce!',
        avatar: '🎪',
      },
      {
        speaker: 'Ref Bot 3000',
        text: 'Onward to Chapter 5: Stealth & Shadow Operations!',
        avatar: '🕶️',
      },
    ],
  },
  {
    chapter: 5,
    title: 'Chapter 5: Fog of War',
    subtitle: 'Stealth Matrix Command',
    opponentName: 'Shadow Master V',
    targetScore: 8,
    aiDifficulty: 'hard',
    initialTwist: 'fog_of_war',
    midGameTwists: [
      {
        scoreTrigger: 4,
        twistId: 'laser_cannon',
        storyText: 'Shadow Master V: "Fire into the mist!"',
      },
      {
        scoreTrigger: 6,
        twistId: 'paddle_shrink',
        storyText: 'Narrator: "PLOT TWIST! Stealth shrinks your target radius!"',
      },
    ],
    introDialog: [
      {
        speaker: 'Shadow Master V',
        text: 'You cannot hit what you cannot see. The shadow covers everything.',
        avatar: '🥷',
      },
      {
        speaker: 'Ref Bot 3000',
        text: 'Track the sound and trajectory! The ball re-emerges right before hitting your goal!',
        avatar: '🤖',
      },
    ],
    winDialog: [
      {
        speaker: 'Shadow Master V',
        text: 'Your reflexes transcend the darkness... I yield.',
        avatar: '🥷',
      },
      {
        speaker: 'Ref Bot 3000',
        text: 'Final Chapter Unlocked: The Ultimate Chaos Grand Championship!',
        avatar: '🌌',
      },
    ],
  },
  {
    chapter: 6,
    title: 'Chapter 6: Ultimate Chaos',
    subtitle: 'Grand Finale of All Twists',
    opponentName: 'Supreme Champion Chronos',
    targetScore: 10,
    aiDifficulty: 'impossible',
    midGameTwists: [
      {
        scoreTrigger: 2,
        twistId: 'gravity_well',
        storyText: 'Chronos: "Phase 1: Gravity Collapse!"',
      },
      {
        scoreTrigger: 4,
        twistId: 'portals',
        storyText: 'Chronos: "Phase 2: Wormhole Disruption!"',
      },
      {
        scoreTrigger: 6,
        twistId: 'multi_ball',
        storyText: 'Chronos: "Phase 3: Multi-Ball Cascade!"',
      },
      {
        scoreTrigger: 8,
        twistId: 'laser_cannon',
        storyText: 'Chronos: "Phase 4: FINAL LASER SHOWDOWN!"',
      },
    ],
    introDialog: [
      {
        speaker: 'Supreme Champion Chronos',
        text: 'You reached the end. Here, every twist happens in rapid succession. Prove your mastery!',
        avatar: '👑',
      },
      {
        speaker: 'Ref Bot 3000',
        text: 'This is it! The pinnacle of Plot Twist Pong! Give it everything you have!',
        avatar: '🔥',
      },
    ],
    winDialog: [
      {
        speaker: 'Supreme Champion Chronos',
        text: 'Unbelievable... You are the true Plot Twist Pong Legend!',
        avatar: '👑',
      },
      {
        speaker: 'Ref Bot 3000',
        text: 'CONGRATULATIONS! You completed Story Mode! Master of all Twists!',
        avatar: '🎉',
      },
    ],
  },
];
