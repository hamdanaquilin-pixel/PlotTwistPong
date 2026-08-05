// Announcer commentary system with audio speech & visual toast overlay support
import { AnnouncerPersonality } from '../types';

export type { AnnouncerPersonality };

export type AnnouncerEvent =
  | 'hit'
  | 'goal'
  | 'miss'
  | 'easy_miss'
  | 'rally_10'
  | 'twist'
  | 'twist_blackhole'
  | 'laser_score'
  | 'down_9'
  | 'comeback_9'
  | 'chaos_25'
  | 'chaos_50'
  | 'chaos_75'
  | 'chaos_100'
  | 'random';

const PERSONALITY_QUOTES: Record<AnnouncerPersonality, Record<string, string[]>> = {
  classic: {
    hit: [
      "Interesting...",
      "The ball has trust issues.",
      "Physics resigned.",
      "Calculated... or was it?",
      "Nice spin on that one!",
      "The paddle is crying.",
      "What a curveball!",
      "Reflexes on point!",
    ],
    goal: [
      "That was embarrassing.",
      "I've seen better.",
      "Ouch! Right past the paddle.",
      "Are you playing with your eyes closed?",
      "Direct hit into the goal!",
      "Did gravity just break?",
      "Who programmed this ball?",
    ],
    miss: [
      "That was embarrassing.",
      "I've seen better.",
      "Oof, completely missed it!",
      "The ball said bye-bye.",
      "Better luck next round!",
    ],
    easy_miss: [
      "That was... unfortunate.",
      "That was embarrassing.",
      "I've seen better.",
      "Oof, completely missed it!",
    ],
    rally_10: [
      "Things are heating up!",
      "10-hit rally! Unbelievable speed!",
      "Neither side is giving up!",
    ],
    twist: [
      "Uh... that's new.",
      "Gravity left the chat.",
      "Is this even Pong anymore?",
      "Hold onto your paddles!",
      "Plot twist activated!",
      "Expect the unexpected!",
    ],
    twist_blackhole: [
      "Uh... that's new.",
      "A singularity appeared in the pitch!",
      "Gravity left the chat.",
    ],
    laser_score: [
      "Completely calculated.",
      "Laser precision score!",
      "Target vaporized!",
    ],
    down_9: [
      "A miracle is required.",
      "Down 0-9... is a comeback even possible?",
      "Press F for respect.",
    ],
    comeback_9: [
      "Hold on... this is getting interesting.",
      "Tied 9-9! The ultimate plot twist!",
      "What an incredible comeback!",
    ],
    chaos_25: [
      "Chaos is brewing...",
      "Speed boost initiated!",
      "Things are getting warm!",
    ],
    chaos_50: [
      "Twists are speeding up!",
      "Hold tight, chaos incoming!",
      "The arena is waking up!",
    ],
    chaos_75: [
      "The arena is shifting!",
      "Warning: Extreme instability!",
      "Maximum overload near!",
    ],
    chaos_100: [
      "MAXIMUM CHAOS ACTIVATED!",
      "APOCALYPSE PONG IS HERE!",
      "MULTIPLE BALLS ENGAGED! GOOD LUCK!",
    ],
    random: [
      "Interesting...",
      "That was embarrassing.",
      "The ball has trust issues.",
      "Physics resigned.",
      "I've seen better.",
      "Gravity left the chat.",
      "Calculated... or was it?",
    ],
  },
  sarcastic: {
    hit: [
      "Oh wow, you actually hit it.",
      "Groundbreaking performance.",
      "Am I supposed to applaud?",
      "Don't get used to it.",
      "A 5-year-old could do that.",
      "Miracles happen every day.",
    ],
    goal: [
      "Shocking. Truly shocking.",
      "Did you forget what a paddle does?",
      "I'm literally sleeping over here.",
      "Are you trying to lose on purpose?",
      "Flawless execution... for the opponent.",
    ],
    miss: [
      "Outstanding whiff.",
      "Are your eyes even open?",
      "Congratulations on missing a stationary line.",
      "You missed an easy ball. Bravo.",
    ],
    easy_miss: [
      "That was... unfortunate.",
      "Is this your first time playing video games?",
      "I have no words for how bad that was.",
      "My disappointment is immeasurable.",
    ],
    rally_10: [
      "Oh look, a rally. Yawn.",
      "Are you two ever going to score?",
      "Wake me up when someone wins a point.",
    ],
    twist: [
      "Oh great, more visual noise.",
      "As if you needed more distractions.",
      "Just what we needed... extra chaos.",
    ],
    twist_blackhole: [
      "A black hole. Perfect. Just perfect.",
      "Try not to get sucked in... or do.",
      "Uh... that's new.",
    ],
    laser_score: [
      "Oh, so now you use laser beams?",
      "Brilliance by accident, no doubt.",
      "Completely calculated... sure.",
    ],
    down_9: [
      "Just surrender already.",
      "0-9. Truly an inspiring performance.",
      "Need me to call a timeout for you?",
    ],
    comeback_9: [
      "Wait, you're actually tying it up? How?",
      "Don't choke now, okay?",
      "Hold on... this is getting interesting.",
    ],
    chaos_25: [
      "Here comes the chaos... hold your applause.",
      "Speeding up. Good luck, you'll need it.",
    ],
    chaos_50: [
      "More twists. Hooray.",
      "The arena is collapsing. Whatever.",
    ],
    chaos_75: [
      "Extreme instability. Try not to panic.",
      "Is it over yet?",
    ],
    chaos_100: [
      "Max chaos. Hope you enjoy suffering.",
      "Complete disaster incoming. Enjoy.",
    ],
    random: [
      "Oh wow, you actually hit it.",
      "Shocking. Truly shocking.",
      "I'm literally sleeping over here.",
      "Outstanding whiff.",
      "Is this your first time playing video games?",
    ],
  },
  aggressive: {
    hit: [
      "SMASH IT HARDER!",
      "NO MERCY!",
      "BOOM! KEEP THE PRESSURE ON!",
      "DESTROY THAT BALL!",
      "PUNISH THAT PADDLE!",
      "STRIKE WITH EVERYTHING YOU GOT!",
    ],
    goal: [
      "UNACCEPTABLE DEFENSE!",
      "WAKE UP AND GUARD THE LINE!",
      "SINK OR SWIM!",
      "DEFEND OR PERISH!",
      "TOTAL FAILURE ON IMPACT!",
    ],
    miss: [
      "WHAT WAS THAT?!",
      "DROP AND GIVE ME TWENTY!",
      "GET YOUR HEAD IN THE GAME!",
      "SLACKER! MOVE FASTER!",
    ],
    easy_miss: [
      "ARE YOU KIDDING ME?! THAT WAS RIGHT THERE!",
      "AMATEUR HOUR! GET IT TOGETHER!",
      "THAT WAS... UNFORTUNATE! DO BETTER!",
    ],
    rally_10: [
      "THINGS ARE HEATING UP!",
      "WAR OF ATTRITION! DON'T DROP IT!",
      "KEEP FIGHTING! NEVER GIVE UP!",
      "MAXIMUM EFFORT!",
    ],
    twist: [
      "ADAPT AND CONQUER!",
      "CHAOS DETECTED! STRIKE THROUGH IT!",
      "NO EXCUSES! WIN REGARDLESS!",
    ],
    twist_blackhole: [
      "BLACK HOLE INCOMING! OVERPOWER THE GRAVITY!",
      "DOMINATE THE SINGULARITY!",
    ],
    laser_score: [
      "COMPLETELY CALCULATED!",
      "TARGET ANNIHILATED!",
      "MAXIMUM POWER ENGAGED!",
      "VAPORIZED INTO DUST!",
    ],
    down_9: [
      "A MIRACLE IS REQUIRED!",
      "0-9 IS AN INSULT! WAKE UP!",
      "SHOW ME WHAT YOU'RE MADE OF!",
    ],
    comeback_9: [
      "HOLD ON... THIS IS GETTING INTERESTING!",
      "THE TIDE HAS TURNED! NO MERCY!",
      "FINISH THEM!",
    ],
    chaos_25: [
      "CHAOS INCOMING! BRACE YOURSELF!",
      "SPEED BOOST! ATTACK!",
    ],
    chaos_50: [
      "TWISTS SPEEDING UP! NO SLACKING!",
      "HOLD TIGHT, FIGHT HARDER!",
    ],
    chaos_75: [
      "ARENA SHIFTING! STAND YOUR GROUND!",
      "MAXIMUM INSTABILITY! DO NOT FALTER!",
    ],
    chaos_100: [
      "MAXIMUM CHAOS ACTIVATED!",
      "APOCALYPSE PONG IS HERE! CHARGE!!!",
    ],
    random: [
      "SMASH IT HARDER!",
      "NO MERCY!",
      "WHAT WAS THAT?!",
      "GET YOUR HEAD IN THE GAME!",
      "TARGET ANNIHILATED!",
    ],
  },
  over_excited: {
    hit: [
      "OH MY GOODNESS WHAT A SHOT!",
      "ABSOLUTELY ELECTRIC!",
      "UNBELIEVABLE REFLEXES!",
      "DID YOU SEE THAT SPIN?!",
      "INSANE TECHNIQUE!",
      "PURE UNADULTERATED TALENT!",
    ],
    goal: [
      "WHAT A BOMB! HE SCORES!",
      "RIGHT DOWN THE SEAM! MAGNIFICENT!",
      "CAN YOU BELIEVE THIS MATCH?!",
      "INCREDIBLE SHOT PLACEMENT!",
    ],
    miss: [
      "OH NOOOO HE JUST MISSED IT!",
      "WHAT A TRAGEDY!",
      "SO CLOSE YET SO FAR!",
      "THE BALL SNEAKS RIGHT PAST!",
    ],
    easy_miss: [
      "WOAH! HE WHIFFED AN EASY BALL!",
      "THAT WAS... UNFORTUNATE! UNBELIEVABLE!",
      "NO WAY! HOW DID THAT SLIP THROUGH?!",
    ],
    rally_10: [
      "THINGS ARE HEATING UP!",
      "TEN HIT RALLY! HIGH OCTANE PONG!",
      "THE CROWD IS GOING WILD!",
      "LEGENDARY EXCHANGE!",
    ],
    twist: [
      "HOLY SMOKES! A PLOT TWIST ACTIVATED!",
      "ARENA OVERLOAD! THIS CHANGES EVERYTHING!",
      "LOOK AT THAT CRAZY PHYSICS!",
    ],
    twist_blackhole: [
      "A SINGULARITY JUST OPENED ON COURT! AMAZING!",
      "THE GRAVITY IS BENDING EVERYTHING!",
    ],
    laser_score: [
      "COMPLETELY CALCULATED!",
      "BOOM! LASER CANNON DIRECT HIT!",
      "BOOM SHAKALAKA!",
      "ABSOLUTE DESTRUCTION!",
    ],
    down_9: [
      "A MIRACLE IS REQUIRED!",
      "CAN WE GET A MIRACLE COMEBACK?!",
      "UNDERDOG STORY IN THE MAKING?!",
    ],
    comeback_9: [
      "HOLD ON... THIS IS GETTING INTERESTING!",
      "IT IS NINE TO NINE! ARE YOU NOT ENTERTAINED?!",
      "THE GREATEST COMEBACK IN PONG HISTORY!",
    ],
    chaos_25: [
      "CHAOS IS BREWING! GET READY FOR LIFT-OFF!",
      "SPEED BOOST INITIATED! OH BABY!",
    ],
    chaos_50: [
      "TWISTS ARE SPEEDING UP! BUCKLE UP EVERYONE!",
      "THIS IS ABSOLUTE CINEMA!",
    ],
    chaos_75: [
      "THE ARENA IS SHIFTING! MIND-BLOWING SCENES!",
      "EXTREME INSTABILITY ALERT! WOW!",
    ],
    chaos_100: [
      "MAXIMUM CHAOS ACTIVATED!",
      "PONG APOCALYPSE UNLEASHED! UNBELIEVABLE MAYHEM!",
    ],
    random: [
      "OH MY GOODNESS WHAT A SHOT!",
      "ABSOLUTELY ELECTRIC!",
      "CAN YOU BELIEVE THIS MATCH?!",
      "BOOM SHAKALAKA!",
      "HOLY SMOKES! THIS IS WILD!",
    ],
  },
};

export interface AnnouncerMessage {
  id: string;
  text: string;
  timestamp: number;
}

type AnnouncerListener = (msg: AnnouncerMessage | null) => void;

class AnnouncerManager {
  private listeners: Set<AnnouncerListener> = new Set();
  private activeMessage: AnnouncerMessage | null = null;
  private clearTimer: number | null = null;
  private lastSpeakTime: number = 0;
  private currentPersonality: AnnouncerPersonality = 'classic';

  public setPersonality(personality: AnnouncerPersonality | string) {
    this.currentPersonality = (personality as AnnouncerPersonality) || 'classic';
  }

  public getPersonality(): AnnouncerPersonality {
    return this.currentPersonality;
  }

  public subscribe(listener: AnnouncerListener) {
    this.listeners.add(listener);
    listener(this.activeMessage);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.activeMessage));
  }

  public speak(
    event: AnnouncerEvent,
    customText?: string,
    announcerEnabled: boolean = true,
    overridePersonality?: AnnouncerPersonality
  ) {
    if (!announcerEnabled) return;

    const now = Date.now();
    // Cooldown check (minimum 2.5s between hit announcements, except goals/twists)
    if (event === 'hit' && now - this.lastSpeakTime < 2800) return;
    this.lastSpeakTime = now;

    const personality = overridePersonality || this.currentPersonality || 'classic';
    const dict = PERSONALITY_QUOTES[personality] || PERSONALITY_QUOTES.classic;

    let text: string;
    // If personality is NOT classic, we prefer the personality's themed quotes for that event!
    if (personality !== 'classic' && dict[event] && dict[event].length > 0) {
      const list = dict[event];
      text = list[Math.floor(Math.random() * list.length)];
    } else if (customText) {
      text = customText;
    } else {
      const list = dict[event] || dict.random || PERSONALITY_QUOTES.classic.random;
      text = list[Math.floor(Math.random() * list.length)];
    }

    const msg: AnnouncerMessage = {
      id: 'ann_' + now + '_' + Math.random(),
      text,
      timestamp: now,
    };

    this.activeMessage = msg;
    this.notify();

    // Browser Speech Synthesis fallback/enhancement if available
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        if (personality === 'sarcastic') {
          utterance.rate = 0.95;
          utterance.pitch = 0.85;
          utterance.volume = 0.85;
        } else if (personality === 'aggressive') {
          utterance.rate = 1.25;
          utterance.pitch = 1.35;
          utterance.volume = 1.0;
        } else if (personality === 'over_excited') {
          utterance.rate = 1.35;
          utterance.pitch = 1.45;
          utterance.volume = 1.0;
        } else {
          utterance.rate = 1.15;
          utterance.pitch = 1.2;
          utterance.volume = 0.8;
        }
        window.speechSynthesis.speak(utterance);
      } catch {
        // Fallback
      }
    }

    if (this.clearTimer !== null) {
      clearTimeout(this.clearTimer);
    }

    this.clearTimer = window.setTimeout(() => {
      this.activeMessage = null;
      this.notify();
    }, 3200);
  }

  public getActiveMessage() {
    return this.activeMessage;
  }
}

export const announcerManager = new AnnouncerManager();
