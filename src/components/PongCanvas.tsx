import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Ball,
  Paddle,
  Portal,
  Bumper,
  LaserBeam,
  BossEntity,
  Particle,
  PlotTwist,
  GameMode,
  AIDifficulty,
  GameTheme,
  AnnouncerPersonality,
  CustomChaosConfig,
} from '../types';
import { soundManager } from '../utils/audio';
import { getSkinById } from '../utils/skins';
import { announcerManager } from '../utils/announcer';
import { getThemeConfig } from '../utils/themes';
import { updateGameStats } from '../utils/storage';

interface PongCanvasProps {
  gameMode: GameMode;
  aiDifficulty: AIDifficulty;
  activeTwist: PlotTwist | null;
  isPaused: boolean;
  touchSensitivity: number;
  onScore: (scorer: 'player1' | 'player2') => void;
  p1Score: number;
  p2Score: number;
  onBossDefeated?: () => void;
  onMultiballScore?: () => void;
  onLaserStun?: () => void;
  player1LaserFired?: boolean;
  player2LaserFired?: boolean;
  multiplayerRole?: 'player1' | 'player2' | null;
  equippedSkinId?: string;
  theme?: GameTheme;
  announcerEnabled?: boolean;
  announcerPersonality?: AnnouncerPersonality;
  customChaos?: CustomChaosConfig;
  onChaosMeterUpdate?: (meter: number) => void;
  touchStateRef?: React.RefObject<{
    p1Up: boolean;
    p1Down: boolean;
    p2Up: boolean;
    p2Down: boolean;
  }>;
  onRegisterFireLaser?: (fn: (owner: 'player1' | 'player2') => void) => void;
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 500;
const INITIAL_BALL_SPEED = 6.5;
const PADDLE_HEIGHT = 90;
const PADDLE_WIDTH = 14;

export const PongCanvas: React.FC<PongCanvasProps> = ({
  gameMode,
  aiDifficulty,
  activeTwist,
  isPaused,
  touchSensitivity,
  onScore,
  p1Score,
  p2Score,
  onBossDefeated,
  onMultiballScore,
  onLaserStun,
  multiplayerRole,
  equippedSkinId = 'classic_cyan',
  theme = 'space',
  announcerEnabled = true,
  announcerPersonality = 'classic',
  customChaos,
  onChaosMeterUpdate,
  touchStateRef,
  onRegisterFireLaser,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const aiStateRef = useRef<{
    targetY: number;
    lastUpdate: number;
    isMissing: boolean;
  }>({ targetY: CANVAS_HEIGHT / 2, lastUpdate: 0, isMissing: false });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Sync announcer personality
  useEffect(() => {
    if (announcerPersonality) {
      announcerManager.setPersonality(announcerPersonality);
    }
  }, [announcerPersonality]);

  // Chaos mode state refs
  const chaosMeterRef = useRef<number>(0);
  const chaosThresholdsRef = useRef<{ t25: boolean; t50: boolean; t75: boolean; t100: boolean }>({
    t25: false,
    t50: false,
    t75: false,
    t100: false,
  });

  // Input states
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const touchP1Y = useRef<number | null>(null);
  const touchP2Y = useRef<number | null>(null);

  // Game state refs for performance in animation loop
  const p1Ref = useRef<Paddle>({
    x: 24,
    y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    targetY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    speed: 8,
    score: 0,
    color: '#38bdf8', // Cyan
  });

  const p2Ref = useRef<Paddle>({
    x: CANVAS_WIDTH - 24 - PADDLE_WIDTH,
    y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    targetY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    speed: 8,
    score: 0,
    color: '#fb7185', // Rose
  });

  const ballsRef = useRef<Ball[]>([]);
  const portalsRef = useRef<Portal[]>([]);
  const bumpersRef = useRef<Bumper[]>([]);
  const lasersRef = useRef<LaserBeam[]>([]);
  const bossRef = useRef<BossEntity | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const screenShakeRef = useRef<number>(0);
  const lastLaserRef = useRef<number>(0);
  const rallyCountRef = useRef<number>(0);

  // Trigger state resets when twist changes
  useEffect(() => {
    if (!activeTwist) {
      // Reset twist elements
      portalsRef.current = [];
      bumpersRef.current = [];
      bossRef.current = null;
      if (ballsRef.current.length > 1) {
        ballsRef.current = [ballsRef.current[0]];
      }
      p1Ref.current.height = PADDLE_HEIGHT;
      p2Ref.current.height = PADDLE_HEIGHT;
      p1Ref.current.isSplit = false;
      p2Ref.current.isSplit = false;
      return;
    }

    screenShakeRef.current = 10;
    soundManager.playTwistAlarm();

    if (activeTwist.id === 'black_hole') {
      announcerManager.speak('twist_blackhole', "Uh... that's new.", announcerEnabled);
    } else {
      announcerManager.speak('twist', undefined, announcerEnabled);
    }

    switch (activeTwist.id) {
      case 'multi_ball': {
        const base = ballsRef.current[0] || createInitialBall();
        const maxBallsCount = Math.max(2, customChaos?.maxBalls ?? 4);
        const newBalls: Ball[] = [base];
        for (let i = 0; i < maxBallsCount - 1; i++) {
          const angle = (Math.PI / 4) * (i - (maxBallsCount - 2) / 2);
          const speed = INITIAL_BALL_SPEED * (0.9 + Math.random() * 0.3);
          newBalls.push({
            id: 'multi_' + Math.random(),
            x: base.x,
            y: base.y,
            vx: Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1),
            vy: Math.sin(angle) * speed,
            radius: 8,
            color: i % 2 === 0 ? '#3b82f6' : '#a855f7',
            trail: [],
            isSpecial: true,
          });
        }
        ballsRef.current = newBalls;
        break;
      }
      case 'giant_ball': {
        ballsRef.current.forEach((b) => {
          b.radius = 28;
          b.color = '#f59e0b';
        });
        break;
      }
      case 'paddle_shrink': {
        p1Ref.current.height = 42;
        p2Ref.current.height = 42;
        break;
      }
      case 'paddle_split': {
        p1Ref.current.isSplit = true;
        p2Ref.current.isSplit = true;
        break;
      }
      case 'portals': {
        portalsRef.current = [
          {
            id: 'p1',
            x1: 220,
            y1: 120,
            x2: 580,
            y2: 380,
            radius: 30,
            color: '#10b981',
            pulse: 0,
          },
        ];
        break;
      }
      case 'pinball_bumpers': {
        bumpersRef.current = [
          { x: CANVAS_WIDTH / 2, y: 130, radius: 26, hits: 0 },
          { x: CANVAS_WIDTH / 2, y: 370, radius: 26, hits: 0 },
          { x: CANVAS_WIDTH / 2 - 120, y: CANVAS_HEIGHT / 2, radius: 22, hits: 0 },
          { x: CANVAS_WIDTH / 2 + 120, y: CANVAS_HEIGHT / 2, radius: 22, hits: 0 },
        ];
        break;
      }
      case 'boss_fight': {
        bossRef.current = {
          x: CANVAS_WIDTH / 2 - 35,
          y: CANVAS_HEIGHT / 2 - 50,
          width: 70,
          height: 100,
          vx: 0,
          vy: 2.5,
          hp: 20,
          maxHp: 20,
          name: 'GLITCH KING',
          shootTimer: 0,
          phase: 1,
        };
        break;
      }
      case 'laser_cannon': {
        p1Ref.current.hasLaser = true;
        p2Ref.current.hasLaser = true;
        break;
      }
      case 'rubber_band':
      case 'arena_quake':
      case 'phantom_ball': {
        if (activeTwist?.id === 'arena_quake') screenShakeRef.current = 14;
        break;
      }
      default:
        break;
    }
  }, [activeTwist]);

  const createInitialBall = (direction: 1 | -1 = 1): Ball => {
    const angle = (Math.random() - 0.5) * (Math.PI / 4);
    const speed = INITIAL_BALL_SPEED;
    let vx = Math.cos(angle) * speed * direction;
    let vy = Math.sin(angle) * speed;
    if (Math.abs(vx) < 4.0) {
      vx = direction * 4.8;
    }
    return {
      id: 'main_' + Math.random(),
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT / 2,
      vx,
      vy,
      radius: activeTwist?.id === 'giant_ball' ? 28 : 9,
      color: activeTwist?.id === 'giant_ball' ? '#f59e0b' : '#38bdf8',
      trail: [],
    };
  };

  // Synchronize scores from props to refs & reset game elements on match restart/play again
  useEffect(() => {
    p1Ref.current.score = p1Score;
    p2Ref.current.score = p2Score;

    if (p1Score === 0 && p2Score === 0) {
      // Reset paddles to center positions
      p1Ref.current.y = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
      p1Ref.current.targetY = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
      p1Ref.current.height = PADDLE_HEIGHT;
      p1Ref.current.isSplit = false;

      p2Ref.current.y = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
      p2Ref.current.targetY = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
      p2Ref.current.height = PADDLE_HEIGHT;
      p2Ref.current.isSplit = false;

      // Reset ball
      ballsRef.current = [createInitialBall(Math.random() > 0.5 ? 1 : -1)];

      // Reset obstacles and state
      portalsRef.current = [];
      bumpersRef.current = [];
      bossRef.current = null;
      lasersRef.current = [];
      particlesRef.current = [];
      screenShakeRef.current = 0;
      rallyCountRef.current = 0;
    }
  }, [p1Score, p2Score]);

  // Subscribe to Multiplayer messages when in online mode
  useEffect(() => {
    if (gameMode !== 'online') return;

    let active = true;
    import('../utils/multiplayer').then(({ mpManager }) => {
      if (!active) return;
      mpManager.addOnMessage('canvas', (msg) => {
        if (msg.type === 'PADDLE_MOVE' && multiplayerRole === 'player1') {
          if (msg.payload && typeof msg.payload.y === 'number') {
            p2Ref.current.y = msg.payload.y;
          }
        } else if (msg.type === 'GAME_STATE_UPDATE' && multiplayerRole === 'player2') {
          if (msg.payload) {
            if (typeof msg.payload.p1Y === 'number') {
              p1Ref.current.y = msg.payload.p1Y;
            }
            if (Array.isArray(msg.payload.balls)) {
              ballsRef.current = msg.payload.balls.map((b: any) => ({
                id: b.id,
                x: b.x,
                y: b.y,
                vx: b.vx,
                vy: b.vy,
                radius: b.radius,
                color: b.color,
                trail: [],
              }));
            }
          }
        }
      });
    });

    return () => {
      active = false;
      import('../utils/multiplayer').then(({ mpManager }) => {
        mpManager.removeOnMessage('canvas');
      });
    };
  }, [gameMode, multiplayerRole]);

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent browser scroll when using game navigation keys
      if (
        ['ArrowUp', 'ArrowDown', 'Space', ' ', 'w', 'W', 's', 'S'].includes(e.key) ||
        ['ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyS', 'ShiftLeft', 'ShiftRight'].includes(e.code)
      ) {
        e.preventDefault();
      }

      keysPressed.current[e.key] = true;
      if (e.key) {
        keysPressed.current[e.key.toLowerCase()] = true;
        keysPressed.current[e.key.toUpperCase()] = true;
      }
      keysPressed.current[e.code] = true;

      // Laser Cannon controls (Left Shift / Space / F for Player 1, Right Shift / Enter for Player 2)
      if (activeTwist?.id === 'laser_cannon') {
        const code = e.code;
        // Left Shift for Player 1 (Left paddle / W,S), Space, or 'F' key
        if (code === 'ShiftLeft' || code === 'Space' || e.key === ' ' || e.key === 'f' || e.key === 'F') {
          fireLaser('player1');
        }
        // Right Shift for Player 2 (Right paddle / Up,Down) in Duel mode, or Enter key
        if (code === 'ShiftRight' || code === 'Enter' || code === 'NumpadEnter') {
          if (gameMode === 'twoplayer') {
            fireLaser('player2');
          } else {
            fireLaser('player1');
          }
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key] = false;
      if (e.key) {
        keysPressed.current[e.key.toLowerCase()] = false;
        keysPressed.current[e.key.toUpperCase()] = false;
      }
      keysPressed.current[e.code] = false;
    };

    const handleBlur = () => {
      keysPressed.current = {};
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [activeTwist, gameMode]);

  const lastLaserP1Ref = useRef<number>(0);
  const lastLaserP2Ref = useRef<number>(0);

  const fireLaser = useCallback((owner: 'player1' | 'player2') => {
    const now = Date.now();
    if (owner === 'player1') {
      if (now - lastLaserP1Ref.current < 400) return;
      lastLaserP1Ref.current = now;
      soundManager.playLaser();
      lasersRef.current.push({
        id: 'laser_' + Math.random(),
        x: p1Ref.current.x + p1Ref.current.width + 5,
        y: p1Ref.current.y + p1Ref.current.height / 2,
        vx: 14,
        owner: 'player1',
        color: '#38bdf8',
      });
    } else {
      if (now - lastLaserP2Ref.current < 400) return;
      lastLaserP2Ref.current = now;
      soundManager.playLaser();
      lasersRef.current.push({
        id: 'laser_' + Math.random(),
        x: p2Ref.current.x - 5,
        y: p2Ref.current.y + p2Ref.current.height / 2,
        vx: -14,
        owner: 'player2',
        color: '#f43f5e',
      });
    }
  }, []);

  useEffect(() => {
    if (onRegisterFireLaser) {
      onRegisterFireLaser(fireLaser);
    }
  }, [onRegisterFireLaser, fireLaser]);

  // Main Game Animation Loop
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const update = () => {
      if (isPaused) return;

      const p1 = p1Ref.current;
      const p2 = p2Ref.current;
      const timeScale = (activeTwist?.id === 'bullet_time' || activeTwist?.id === 'drama_mode') ? 0.45 : 1.0;
      const isInverted = activeTwist?.id === 'inverted_controls';

      
      // Banana peel paddle collision
      bumpersRef.current.forEach((b, idx) => {
        if (b.type === 'banana') {
          // Check P1
          if (b.x < p1.x + p1.width && b.x + b.radius > p1.x && b.y < p1.y + p1.height && b.y + b.radius > p1.y) {
            p1.slipMs = 3000;
            bumpersRef.current.splice(idx, 1);
            spawnSparks(b.x, b.y, '#eab308');
          }
          // Check P2
          else if (b.x < p2.x + p2.width && b.x + b.radius > p2.x && b.y < p2.y + p2.height && b.y + b.radius > p2.y) {
            p2.slipMs = 3000;
            bumpersRef.current.splice(idx, 1);
            spawnSparks(b.x, b.y, '#eab308');
          }
        }
      });
      
      // 1. Player 1 Movement (Keyboard W/S or Arrow Up/Down or Touch)
      let p1Speed = p1.speed * timeScale;
      if (p1.slipMs && p1.slipMs > 0) {
        p1.slipMs -= 16;
        p1Speed = 0;
        p1.y += 2; // sliding down
      }
      if (p1.frozenMs && p1.frozenMs > 0) {
        p1.frozenMs -= 16;
        p1Speed = 0;
      }

      if (gameMode === 'online' && multiplayerRole === 'player2') {
        // Guest receives P1 position from Host via WebSocket update
      } else {
        let p1MoveUp = keysPressed.current['w'] || keysPressed.current['W'] || keysPressed.current['KeyW'] || Boolean(touchStateRef?.current?.p1Up);
        let p1MoveDown = keysPressed.current['s'] || keysPressed.current['S'] || keysPressed.current['KeyS'] || Boolean(touchStateRef?.current?.p1Down);

        // In single player or online host mode, allow Arrow Up / Arrow Down for Player 1
        if (gameMode !== 'twoplayer') {
          p1MoveUp = p1MoveUp || keysPressed.current['ArrowUp'] || keysPressed.current['Up'];
          p1MoveDown = p1MoveDown || keysPressed.current['ArrowDown'] || keysPressed.current['Down'];
        }

        if (p1MoveUp) {
          p1.y += (isInverted ? p1Speed : -p1Speed);
        }
        if (p1MoveDown) {
          p1.y += (isInverted ? -p1Speed : p1Speed);
        }

        if (touchP1Y.current !== null) {
          const target = touchP1Y.current - p1.height / 2;
          p1.y += (target - p1.y) * 0.25 * touchSensitivity;
        }
      }

      // Apply Rubber Band Handicap or Paddle Shrink sizes
      if (activeTwist?.id === 'rubber_band') {
        if (p1.score > p2.score) {
          p1.height = 45;
          p2.height = 140;
        } else if (p2.score > p1.score) {
          p1.height = 140;
          p2.height = 45;
        } else {
          p1.height = PADDLE_HEIGHT;
          p2.height = PADDLE_HEIGHT;
        }
      } else if (activeTwist?.id === 'paddle_shrink') {
        p1.height = 40;
        p2.height = 40;
      } else if (!p1.isSplit) {
        p1.height = PADDLE_HEIGHT;
        p2.height = PADDLE_HEIGHT;
      }

      if (activeTwist?.id === 'arena_quake') {
        screenShakeRef.current = 10;
      }

      // Constrain P1 inside court
      p1.y = Math.max(0, Math.min(CANVAS_HEIGHT - p1.height, p1.y));

      // 2. Player 2 Movement (AI, Local 2-Player, or Online Multiplayer)
      let p2Speed = p2.speed * timeScale;
      if (p2.slipMs && p2.slipMs > 0) {
        p2.slipMs -= 16;
        p2Speed = 0;
        p2.y += 2; // sliding down
      }
      if (p2.frozenMs && p2.frozenMs > 0) {
        p2.frozenMs -= 16;
        p2Speed = 0;
      }

      if (gameMode === 'online') {
        if (multiplayerRole === 'player2') {
          // Player 2 is controlling right paddle on their own screen
          const p2MoveUp =
            keysPressed.current['ArrowUp'] ||
            keysPressed.current['Up'] ||
            keysPressed.current['w'] ||
            keysPressed.current['W'] ||
            keysPressed.current['KeyW'];
          const p2MoveDown =
            keysPressed.current['ArrowDown'] ||
            keysPressed.current['Down'] ||
            keysPressed.current['s'] ||
            keysPressed.current['S'] ||
            keysPressed.current['KeyS'];

          if (p2MoveUp) {
            p2.y += (isInverted ? p2Speed : -p2Speed);
          }
          if (p2MoveDown) {
            p2.y += (isInverted ? -p2Speed : p2Speed);
          }
          if (touchP2Y.current !== null || touchP1Y.current !== null) {
            const touchY = touchP2Y.current ?? touchP1Y.current;
            if (touchY !== null) {
              const target = touchY - p2.height / 2;
              p2.y += (target - p2.y) * 0.25 * touchSensitivity;
            }
          }
          // Send paddle position to Host
          import('../utils/multiplayer').then(({ mpManager }) => {
            mpManager.sendPaddleMove(p2.y);
          });
        }
        // If Host (player1), P2 position is updated from incoming PADDLE_MOVE messages
      } else if (gameMode === 'twoplayer') {
        const p2MoveUp = keysPressed.current['ArrowUp'] || keysPressed.current['Up'] || Boolean(touchStateRef?.current?.p2Up);
        const p2MoveDown = keysPressed.current['ArrowDown'] || keysPressed.current['Down'] || Boolean(touchStateRef?.current?.p2Down);

        if (p2MoveUp) {
          p2.y += (isInverted ? p2Speed : -p2Speed);
        }
        if (p2MoveDown) {
          p2.y += (isInverted ? -p2Speed : p2Speed);
        }
        if (touchP2Y.current !== null) {
          const target = touchP2Y.current - p2.height / 2;
          p2.y += (target - p2.y) * 0.25 * touchSensitivity;
        }
      } else {
        // AI Logic
        const mainBall = ballsRef.current.find(b => b.vx > 0) || ballsRef.current[0];
        if (mainBall) {
          const now = Date.now();
          const reactionTime = aiDifficulty === 'super_easy' ? 800 : aiDifficulty === 'easy' ? 500 : aiDifficulty === 'medium' ? 250 : aiDifficulty === 'hard' ? 100 : 50;
          
          if (now - aiStateRef.current.lastUpdate > reactionTime) {
            aiStateRef.current.lastUpdate = now;
            
            if (aiDifficulty === 'impossible') {
              if (aiStateRef.current.isMissing) {
                if (mainBall.vx < 0) aiStateRef.current.isMissing = false;
              } else {
                if (mainBall.vx > 0) aiStateRef.current.isMissing = Math.random() < 0.005;
              }
            } else {
              aiStateRef.current.isMissing = false;
            }
            
            let maxError = 0;
            if (aiDifficulty === 'super_easy') maxError = 150;
            else if (aiDifficulty === 'easy') maxError = 100;
            else if (aiDifficulty === 'medium') maxError = 40;
            else if (aiDifficulty === 'hard') maxError = 10;
            else if (aiDifficulty === 'impossible') maxError = 0;
            
            if (aiStateRef.current.isMissing) maxError = 150;
            
            const errorOffset = (Math.random() - 0.5) * maxError;
            
            if (mainBall.vx > 0) {
               // Predict where the ball will land
               let predictedY = mainBall.y;
               let timeToReach = (CANVAS_WIDTH - 20 - mainBall.x) / mainBall.vx;
               if (timeToReach > 0) {
                 predictedY = mainBall.y + mainBall.vy * timeToReach;
                 // Bounce logic approximation
                 let bounces = Math.floor(Math.abs(predictedY) / CANVAS_HEIGHT);
                 let remainder = Math.abs(predictedY) % CANVAS_HEIGHT;
                 if (bounces % 2 === 1) {
                   predictedY = CANVAS_HEIGHT - remainder;
                 } else {
                   predictedY = remainder;
                 }
               }
               aiStateRef.current.targetY = predictedY - p2.height / 2 + errorOffset;
            } else {
               // Move to center
               aiStateRef.current.targetY = CANVAS_HEIGHT / 2 - p2.height / 2 + errorOffset;
            }
          }
          
          let shouldMove = true;
          if (aiDifficulty === 'super_easy' && mainBall.vx > 0 && mainBall.x < CANVAS_WIDTH * 0.7) shouldMove = false;
          else if (aiDifficulty === 'easy' && mainBall.vx > 0 && mainBall.x < CANVAS_WIDTH * 0.4) shouldMove = false;
          
          if (shouldMove) {
            const diff = aiStateRef.current.targetY - p2.y;
            const currentAiSpeed = p2Speed;

            if (Math.abs(diff) > 2) {
              p2.y += Math.sign(diff) * Math.min(Math.abs(diff), currentAiSpeed);
            }
          }
        }

        // AI Random Laser Fire during laser twist
        if (activeTwist?.id === 'laser_cannon' && Math.random() < 0.02) {
          lasersRef.current.push({
            id: 'laser_' + Math.random(),
            x: p2.x - 10,
            y: p2.y + p2.height / 2,
            vx: -14,
            owner: 'player2',
            color: '#fb7185',
          });
          soundManager.playLaser();
        }
      }
      p2.y = Math.max(0, Math.min(CANVAS_HEIGHT - p2.height, p2.y));

      // 2b. Broadcast State from Host in Online mode
      if (gameMode === 'online' && multiplayerRole === 'player1') {
        import('../utils/multiplayer').then(({ mpManager }) => {
          mpManager.sendGameState({
            p1Y: p1.y,
            p2Y: p2.y,
            balls: ballsRef.current.map((b) => ({ id: b.id, x: b.x, y: b.y, vx: b.vx, vy: b.vy, radius: b.radius, color: b.color })),
            p1Score: p1.score,
            p2Score: p2.score,
          });
        });
      }

      // 3. Update Boss
      if (bossRef.current) {
        const boss = bossRef.current;
        boss.y += boss.vy * timeScale;
        if (boss.y <= 40 || boss.y + boss.height >= CANVAS_HEIGHT - 40) {
          boss.vy = -boss.vy;
        }

        boss.shootTimer += 16 * timeScale;
        if (boss.shootTimer > 1800) {
          boss.shootTimer = 0;
          // Shoot lasers in both directions
          lasersRef.current.push(
            {
              id: 'boss_l1',
              x: boss.x - 10,
              y: boss.y + boss.height / 2,
              vx: -10,
              owner: 'player2',
              color: '#f59e0b',
            },
            {
              id: 'boss_l2',
              x: boss.x + boss.width + 10,
              y: boss.y + boss.height / 2,
              vx: 10,
              owner: 'player1',
              color: '#f59e0b',
            }
          );
          soundManager.playLaser();
        }
      }

      // 4. Update Laser Beams
      lasersRef.current.forEach((l) => {
        l.x += l.vx * timeScale;

        // Check laser collision with P1
        if (
          l.owner === 'player2' &&
          l.x <= p1.x + p1.width &&
          l.x >= p1.x &&
          l.y >= p1.y &&
          l.y <= p1.y + p1.height
        ) {
          p1.frozenMs = 1200;
          l.x = -999;
          soundManager.playExplosion();
          spawnSparks(p1.x + p1.width, l.y, '#38bdf8');
          announcerManager.speak('laser_score', 'Completely calculated.', announcerEnabled);
          if (onLaserStun) onLaserStun();
        }

        // Check laser collision with P2
        if (
          l.owner === 'player1' &&
          l.x >= p2.x &&
          l.x <= p2.x + p2.width &&
          l.y >= p2.y &&
          l.y <= p2.y + p2.height
        ) {
          p2.frozenMs = 1200;
          l.x = 9999;
          soundManager.playExplosion();
          spawnSparks(p2.x, l.y, '#fb7185');
          announcerManager.speak('laser_score', 'Completely calculated.', announcerEnabled);
          if (onLaserStun) onLaserStun();
        }

        // Check laser collision with Boss
        if (
          bossRef.current &&
          l.x >= bossRef.current.x &&
          l.x <= bossRef.current.x + bossRef.current.width &&
          l.y >= bossRef.current.y &&
          l.y <= bossRef.current.y + bossRef.current.height
        ) {
          bossRef.current.hp -= 1;
          l.x = -999;
          soundManager.playExplosion();
          spawnSparks(l.x, l.y, '#f59e0b');
          if (bossRef.current.hp <= 0) {
            bossRef.current = null;
            soundManager.playScore(true);
            if (onBossDefeated) onBossDefeated();
          }
        }
      });
      lasersRef.current = lasersRef.current.filter((l) => l.x > 0 && l.x < CANVAS_WIDTH);

      
      // Bumper Movement
      for (let i = bumpersRef.current.length - 1; i >= 0; i--) {
        const b = bumpersRef.current[i];
        if (b.type === 'duck') {
          b.x += b.vx || 0;
          b.y += b.vy || 0;
        } else if (b.type === 'box') {
          b.y += (b.vy || 0);
        } else if (b.type === 'banana') {
          b.y += (b.vy || 0);
        }
        
        // Despawn out of bounds
        if (b.x < -100 || b.x > CANVAS_WIDTH + 100 || b.y > CANVAS_HEIGHT + 100) {
          bumpersRef.current.splice(i, 1);
        }
      }
      
      
      // Spawn new twists elements
      if (activeTwist?.id === 'duck_invasion' && Math.random() < 0.02) {
        const isLeft = Math.random() < 0.5;
        bumpersRef.current.push({
          x: isLeft ? -20 : CANVAS_WIDTH + 20,
          y: 40 + Math.random() * (CANVAS_HEIGHT - 80),
          radius: 18,
          hits: 0,
          type: 'duck',
          vx: isLeft ? (1.5 + Math.random()) : -(1.5 + Math.random()),
          vy: (Math.random() - 0.5) * 1.5,
        });
      }

      if (activeTwist?.id === 'amazon_delivery' && Math.random() < 0.02) {
        bumpersRef.current.push({
          x: CANVAS_WIDTH / 2 + (Math.random() - 0.5) * 200,
          y: -20,
          radius: 20,
          hits: 0,
          type: 'box',
          vx: 0,
          vy: 2.5,
        });
      }
      if (activeTwist?.id === 'banana_peel' && Math.random() < 0.005) {
        bumpersRef.current.push({
          x: 100 + Math.random() * (CANVAS_WIDTH - 200),
          y: -20,
          radius: 15,
          hits: 0,
          type: 'banana',
          vx: 0,
          vy: 1.5,
        });
      }

      // 5. Update Balls Physics
      const currentBalls = ballsRef.current;
      const survivingBalls: Ball[] = [];

      currentBalls.forEach((ball) => {
        // Trail recording
        ball.trail.unshift({ x: ball.x, y: ball.y, alpha: 1.0 });
        if (ball.trail.length > 8) ball.trail.pop();
        ball.trail.forEach((t) => (t.alpha -= 0.12));

        // Custom Chaos Gravity & Wind Physics
        const gravityFactor = customChaos?.gravity !== undefined ? customChaos.gravity / 100 : 1.0;
        const windFactor = customChaos?.wind !== undefined ? customChaos.wind / 100 : 0;

        // Gravity force adjustment (downward pull if > 100%, upward drift if < 100%)
        if (gravityFactor !== 1.0) {
          ball.vy += (gravityFactor - 1.0) * 0.08 * timeScale;
        }

        // Horizontal wind force adjustment
        if (windFactor !== 0) {
          ball.vx += windFactor * 0.06 * timeScale;
        }

        // Gravity Well Acceleration Twist
        if (activeTwist?.id === 'gravity_well') {
          const gx = CANVAS_WIDTH / 2 - ball.x;
          const gy = CANVAS_HEIGHT / 2 - ball.y;
          const dist = Math.sqrt(gx * gx + gy * gy) + 1;
          if (dist < 260) {
            const force = (220 / dist) * 0.12 * Math.max(0.2, gravityFactor);
            ball.vx += (gx / dist) * force;
            ball.vy += (gy / dist) * force;
          }
        }

        
        // Balloon Ball Twist
        if (activeTwist?.id === 'balloon_ball') {
          ball.vy -= 0.12 * timeScale; // float upward
          ball.vx += (Math.random() - 0.5) * 1.2 * timeScale; // unpredictable side movement
        }

        // Magnetic Paddles Twist
        if (activeTwist?.id === 'magnetic_paddles') {
          const polarity = Math.sin(Date.now() / 800) > 0 ? 1 : -1;
          const p1Dist = Math.abs(ball.x - (p1.x + p1.width));
          const p2Dist = Math.abs(ball.x - p2.x);
          
          if (p1Dist < 250 && p1Dist < p2Dist) {
             const force = polarity * (40 / Math.max(p1Dist, 10));
             ball.vx -= force * timeScale;
             ball.vy += polarity * ((p1.y + p1.height/2 - ball.y) / 100) * timeScale;
          } else if (p2Dist < 250) {
             const force = polarity * (40 / Math.max(p2Dist, 10));
             ball.vx += force * timeScale;
             ball.vy += polarity * ((p2.y + p2.height/2 - ball.y) / 100) * timeScale;
          }
        }

        // Confused Ball Twist
        if (activeTwist?.id === 'confused_ball') {
           if (Math.random() < 0.015) {
             ball.vx = (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 4 + 4);
             ball.vy = (Math.random() - 0.5) * 8;
             spawnSparks(ball.x, ball.y, '#a855f7');
           }
        }

        // Move ball
        ball.x += ball.vx * timeScale;
        ball.y += ball.vy * timeScale;

        // Enforce minimum horizontal velocity continuously so ball never gets trapped vertically
        if (Math.abs(ball.vx) < 3.2) {
          ball.vx = (ball.vx >= 0 ? 1 : -1) * (3.8 + Math.random() * 0.5);
        }

        // Top/Bottom Bounce
        if (ball.y - ball.radius <= 0) {
          ball.y = ball.radius;
          ball.vy = Math.abs(ball.vy);
          if (Math.abs(ball.vx) < 3.5) {
            ball.vx = (ball.vx >= 0 ? 1 : -1) * (3.8 + Math.random());
          }
          
          if (activeTwist?.id === 'baby_mode') {
             soundManager.playSqueak();
          } else {
             soundManager.playBounce(1.2);
          }

          spawnSparks(ball.x, ball.y, '#a855f7');
        } else if (ball.y + ball.radius >= CANVAS_HEIGHT) {
          ball.y = CANVAS_HEIGHT - ball.radius;
          ball.vy = -Math.abs(ball.vy);
          if (Math.abs(ball.vx) < 3.5) {
            ball.vx = (ball.vx >= 0 ? 1 : -1) * (3.8 + Math.random());
          }
          
          if (activeTwist?.id === 'baby_mode') {
             soundManager.playSqueak();
          } else {
             soundManager.playBounce(1.2);
          }

          spawnSparks(ball.x, ball.y, '#a855f7');
        }


        // Bumpers & Obstacles Collision
        bumpersRef.current.forEach((b) => {
          if (b.type === 'banana') return; // bananas don't bounce the ball
          
          const dx = ball.x - b.x;
          const dy = ball.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < ball.radius + b.radius) {
            const nx = dx / dist;
            const ny = dy / dist;
            const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy) * (b.type === 'box' ? 0.8 : 1.15);
            ball.vx = nx * speed;
            ball.vy = ny * speed;
            
            if (b.type === 'duck') {
               soundManager.playQuack();
               spawnSparks(b.x + nx * b.radius, b.y + ny * b.radius, '#fbbf24');
            } else if (b.type === 'box') {
               soundManager.playBounce(0.5); // thud
               spawnSparks(b.x + nx * b.radius, b.y + ny * b.radius, '#a16207');
            } else {
               soundManager.playBounce(1.8);
               spawnSparks(b.x + nx * b.radius, b.y + ny * b.radius, '#f97316');
            }
            b.hits += 1;
          }
        });


        // Decrement warp cooldown if active
        if (ball.warpCooldown && ball.warpCooldown > 0) {
          ball.warpCooldown -= 16 * timeScale;
        }

        // Portals Warp Twist
        if (!ball.warpCooldown || ball.warpCooldown <= 0) {
          portalsRef.current.forEach((p) => {
            const d1 = Math.hypot(ball.x - p.x1, ball.y - p.y1);
            const d2 = Math.hypot(ball.x - p.x2, ball.y - p.y2);

            let isWarped = false;
            let targetX = 0;
            let targetY = 0;

            if (d1 < ball.radius + p.radius) {
              isWarped = true;
              targetX = p.x2;
              targetY = p.y2;
            } else if (d2 < ball.radius + p.radius) {
              isWarped = true;
              targetX = p.x1;
              targetY = p.y1;
            }

            if (isWarped) {
              const now = Date.now();
              if (now - (ball.lastWarpTime || 0) < 2000) {
                ball.recentWarpsCount = (ball.recentWarpsCount || 0) + 1;
              } else {
                ball.recentWarpsCount = 1;
              }
              ball.lastWarpTime = now;

              // Solution: If ball is trapped in a portal loop (3+ rapid warps), reset ball position to center!
              if (ball.recentWarpsCount >= 3) {
                ball.x = CANVAS_WIDTH / 2;
                ball.y = CANVAS_HEIGHT / 2 + (Math.random() * 80 - 40);
                const speed = Math.max(INITIAL_BALL_SPEED, 6);
                const angle = (Math.random() * Math.PI / 3) - Math.PI / 6;
                const dir = Math.random() > 0.5 ? 1 : -1;
                ball.vx = Math.cos(angle) * speed * dir;
                ball.vy = Math.sin(angle) * speed;
                ball.warpCooldown = 2500; // 2.5s portal immunity
                ball.recentWarpsCount = 0;

                soundManager.playWarp();
                spawnSparks(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, '#38bdf8');

                // Relocate portals to break bad spatial loops
                p.x1 = 180 + Math.random() * 100;
                p.y1 = 100 + Math.random() * 120;
                p.x2 = CANVAS_WIDTH - (180 + Math.random() * 100);
                p.y2 = CANVAS_HEIGHT - (100 + Math.random() * 120);
              } else {
                const dirX = ball.vx >= 0 ? 1 : -1;
                const exitOffset = p.radius + ball.radius + 35;
                ball.x = targetX + dirX * exitOffset;
                ball.y = targetY + (ball.vy > 0 ? 12 : -12);
                ball.vx = dirX * Math.max(Math.abs(ball.vx), 5.5);
                if (Math.abs(ball.vy) < 1.5) {
                  ball.vy = (Math.random() > 0.5 ? 1 : -1) * (2.5 + Math.random() * 2);
                }
                ball.warpCooldown = 1000;
                soundManager.playWarp();
                spawnSparks(targetX, targetY, '#10b981');
              }
            }
          });
        }

        // Boss Ball Collision
        if (bossRef.current) {
          const b = bossRef.current;
          if (
            ball.x + ball.radius >= b.x &&
            ball.x - ball.radius <= b.x + b.width &&
            ball.y + ball.radius >= b.y &&
            ball.y - ball.radius <= b.y + b.height
          ) {
            ball.vx = -ball.vx;
            b.hp -= 2;
            soundManager.playExplosion();
            spawnSparks(ball.x, ball.y, '#f59e0b');
            if (b.hp <= 0) {
              bossRef.current = null;
              soundManager.playScore(true);
              if (onBossDefeated) onBossDefeated();
            }
          }
        }

        // P1 & P2 Paddle Collision
        const checkPaddleHit = (paddle: Paddle, isLeft: boolean): boolean => {
          if (paddle.isSplit) {
            const segH = paddle.height * 0.4;
            const y1 = paddle.y;
            const y2 = paddle.y + paddle.height - segH;
            const hitSeg1 = ball.y >= y1 && ball.y <= y1 + segH;
            const hitSeg2 = ball.y >= y2 && ball.y <= y2 + segH;
            if (!hitSeg1 && !hitSeg2) return false;
          }

          if (
            isLeft
              ? ball.x - ball.radius <= paddle.x + paddle.width && ball.x + ball.radius >= paddle.x
              : ball.x + ball.radius >= paddle.x && ball.x - ball.radius <= paddle.x + paddle.width
          ) {
            if (ball.y >= paddle.y - 5 && ball.y <= paddle.y + paddle.height + 5) {
              const relativeIntersectY = paddle.y + paddle.height / 2 - ball.y;
              const normalizedRelativeIntersectionY = relativeIntersectY / (paddle.height / 2);
              // Clamp normalized Y to [-0.8, 0.8] so bounce angle is never too vertical
              const clampedNormY = Math.max(-0.8, Math.min(0.8, normalizedRelativeIntersectionY));
              const bounceAngle = (clampedNormY * Math.PI) / 3.4;

              const speed = Math.min(14, Math.hypot(ball.vx, ball.vy) * 1.05);
              let newVx = (isLeft ? 1 : -1) * speed * Math.cos(bounceAngle);
              let newVy = speed * -Math.sin(bounceAngle);

              if (Math.abs(newVx) < 3.8) {
                newVx = (isLeft ? 1 : -1) * 3.8;
              }

              ball.vx = newVx;
              ball.vy = newVy;

              if (isLeft) ball.x = paddle.x + paddle.width + ball.radius + 1;
              else ball.x = paddle.x - ball.radius - 1;

              
              if (activeTwist?.id === 'baby_mode') {
                 soundManager.playSqueak();
              } else {
                 soundManager.playBounce(1.0);
              }

              spawnSparks(ball.x, ball.y, paddle.color);

              // Update Balls Hit Stat
              updateGameStats({ ballsHit: 1 });

              // Announcer commentary on hit & rally tracking
              rallyCountRef.current += 1;
              if (rallyCountRef.current === 10) {
                announcerManager.speak('rally_10', 'Things are heating up!', announcerEnabled);
              } else {
                announcerManager.speak('hit', undefined, announcerEnabled);
              }

              // Every hit fills Chaos Meter
              const chaosSpeedMult = customChaos?.chaosSpeed !== undefined ? customChaos.chaosSpeed / 100 : 1.0;
              const newMeter = Math.min(100, chaosMeterRef.current + Math.max(1, Math.round(7 * chaosSpeedMult)));
              chaosMeterRef.current = newMeter;
              if (onChaosMeterUpdate) onChaosMeterUpdate(newMeter);

              // Check Chaos threshold milestones
              const t = chaosThresholdsRef.current;
              if (newMeter >= 25 && !t.t25) {
                t.t25 = true;
                announcerManager.speak('chaos_25', "Small events starting! Speed boost!", announcerEnabled);
                spawnSparks(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, '#eab308');
              }
              if (newMeter >= 50 && !t.t50) {
                t.t50 = true;
                announcerManager.speak('chaos_50', "Plot twists becoming more frequent!", announcerEnabled);
              }
              if (newMeter >= 75 && !t.t75) {
                t.t75 = true;
                announcerManager.speak('chaos_75', "The arena is changing!", announcerEnabled);
                screenShakeRef.current = 15;
              }
              if (newMeter >= 100 && !t.t100) {
                t.t100 = true;
                announcerManager.speak('chaos_100', "MAXIMUM CHAOS ACTIVATED!", announcerEnabled);
                screenShakeRef.current = 25;
                soundManager.playExplosion();

                // Spawn multi-ball storm
                for (let i = 0; i < 4; i++) {
                  const angle = (Math.PI / 4) * (i + 1);
                  ballsRef.current.push({
                    id: 'chaos_ball_' + Math.random(),
                    x: CANVAS_WIDTH / 2,
                    y: CANVAS_HEIGHT / 2,
                    vx: Math.cos(angle) * 7 * (i % 2 === 0 ? 1 : -1),
                    vy: Math.sin(angle) * 7,
                    radius: 9,
                    color: '#f43f5e',
                    trail: [],
                    isSpecial: true,
                  });
                }
              }

              return true;
            }
          }
          return false;
        };

        checkPaddleHit(p1, true);
        checkPaddleHit(p2, false);

        
        
        // Score Detection
        if (ball.x < -20) {
          if (ball.isSpecial) {
             spawnSparks(0, ball.y, ball.color);
             soundManager.playBounce(0.8);
          } else {
             // P2 Scores!
             p2.score += 1;
             updateGameStats({ goalsScored: 1 });
             soundManager.playScore(false);
             spawnExplosion(0, ball.y, '#fb7185');

             rallyCountRef.current = 0;
             if ((p1.score === 0 && p2.score === 9) || (p1.score === 9 && p2.score === 0)) {
               announcerManager.speak('down_9', 'A miracle is required.', announcerEnabled);
             } else if (p1.score === 9 && p2.score === 9) {
               announcerManager.speak('comeback_9', 'Hold on... this is getting interesting.', announcerEnabled);
             } else if (Math.abs(ball.vx) < 5.5) {
               announcerManager.speak('easy_miss', 'That was... unfortunate.', announcerEnabled);
             } else {
               announcerManager.speak('goal', undefined, announcerEnabled);
             }

             if (ballsRef.current.length > 1 && onMultiballScore) {
               onMultiballScore();
             }
             onScore('player2');
             survivingBalls.length = 0; // force round reset
          }
        } else if (ball.x > CANVAS_WIDTH + 20) {
          if (ball.isSpecial) {
             spawnSparks(CANVAS_WIDTH, ball.y, ball.color);
             soundManager.playBounce(0.8);
          } else {
             // P1 Scores!
             p1.score += 1;
             updateGameStats({ goalsScored: 1 });
             soundManager.playScore(true);
             spawnExplosion(CANVAS_WIDTH, ball.y, '#38bdf8');

             rallyCountRef.current = 0;
             if ((p1.score === 0 && p2.score === 9) || (p1.score === 9 && p2.score === 0)) {
               announcerManager.speak('down_9', 'A miracle is required.', announcerEnabled);
             } else if (p1.score === 9 && p2.score === 9) {
               announcerManager.speak('comeback_9', 'Hold on... this is getting interesting.', announcerEnabled);
             } else if (Math.abs(ball.vx) < 5.5) {
               announcerManager.speak('easy_miss', 'That was... unfortunate.', announcerEnabled);
             } else {
               announcerManager.speak('goal', undefined, announcerEnabled);
             }

             if (ballsRef.current.length > 1 && onMultiballScore) {
               onMultiballScore();
             }
             onScore('player1');
             survivingBalls.length = 0; // force round reset
          }
        } else {
          // If we haven't forced a round reset, keep it
          if (survivingBalls.length > 0 || currentBalls.every(b => (b.x > -20 && b.x < CANVAS_WIDTH + 20) || b.isSpecial)) {
             survivingBalls.push(ball);
          }
        }


      });

      // Respawn main ball if empty
      if (survivingBalls.length === 0) {
        ballsRef.current = [createInitialBall(Math.random() > 0.5 ? 1 : -1)];
      } else {
        ballsRef.current = survivingBalls;
      }

      // 6. Update Particles
      particlesRef.current.forEach((p) => {
        p.x += p.vx * timeScale;
        p.y += p.vy * timeScale;
        p.life += 16;
        p.alpha = Math.max(0, 1 - p.life / p.maxLife);
      });
      particlesRef.current = particlesRef.current.filter((p) => p.life < p.maxLife);

      // Render Everything onto Canvas
      render(ctx);

      animId = requestAnimationFrame(update);
    };

    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, [gameMode, aiDifficulty, activeTwist, isPaused, touchSensitivity, onScore, onBossDefeated, onMultiballScore, onLaserStun]);

  // Particle Generators
  const spawnSparks = (x: number, y: number, color: string) => {
    for (let i = 0; i < 12; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 5;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: 2 + Math.random() * 3,
        life: 0,
        maxLife: 300 + Math.random() * 200,
        alpha: 1,
      });
    }
  };

  const spawnExplosion = (x: number, y: number, color: string) => {
    screenShakeRef.current = 8;
    for (let i = 0; i < 24; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 7;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: 3 + Math.random() * 5,
        life: 0,
        maxLife: 500,
        alpha: 1,
      });
    }
  };

  // Canvas Render Method
  const render = (ctx: CanvasRenderingContext2D) => {
    ctx.save();

    // Screen Shake Offset
    if (screenShakeRef.current > 0) {
      const rx = (Math.random() - 0.5) * screenShakeRef.current;
      const ry = (Math.random() - 0.5) * screenShakeRef.current;
      ctx.translate(rx, ry);
      screenShakeRef.current *= 0.88;
      if (screenShakeRef.current < 0.5) screenShakeRef.current = 0;
    }

    // Theme config
    const themeConfig = getThemeConfig(theme);

    // Background Cyber Pitch
    const isArenaChanging = chaosMeterRef.current >= 75;
    const isMaxChaos = chaosMeterRef.current >= 100;

    if (isMaxChaos) {
      ctx.fillStyle = '#11061f'; // Deep purple chaos canvas
    } else {
      ctx.fillStyle = themeConfig.bgCanvas;
    }
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Grid Lines (Shifts hue dynamically when Arena Changes at 75%+)
    if (isArenaChanging) {
      const hue = (Date.now() / 25) % 360;
      ctx.strokeStyle = `hsla(${hue}, 80%, 50%, 0.35)`;
      ctx.lineWidth = isMaxChaos ? 2 : 1.5;
    } else {
      ctx.strokeStyle = themeConfig.gridColor;
      ctx.lineWidth = 1;
    }

    for (let x = 0; x < CANVAS_WIDTH; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y < CANVAS_HEIGHT; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }

    // Center Dashed Net Line
    ctx.strokeStyle = isMaxChaos ? '#f43f5e' : isArenaChanging ? '#a855f7' : themeConfig.netColor;
    ctx.lineWidth = isMaxChaos ? 6 : 4;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH / 2, 0);
    ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    // Digital Screen Glitches in Max Chaos (100%)
    if (isMaxChaos && Math.random() < 0.4) {
      ctx.save();
      const gy = Math.random() * CANVAS_HEIGHT;
      const gh = 3 + Math.random() * 14;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(244, 63, 94, 0.25)' : 'rgba(168, 85, 247, 0.25)';
      ctx.fillRect(0, gy, CANVAS_WIDTH, gh);
      ctx.restore();
    }

    // Render Gravity Well Twist Vortex
    if (activeTwist?.id === 'gravity_well') {
      ctx.save();
      const time = Date.now() * 0.003;
      ctx.translate(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
      ctx.rotate(time);
      const grad = ctx.createRadialGradient(0, 0, 5, 0, 0, 140);
      grad.addColorStop(0, 'rgba(168, 85, 247, 0.6)');
      grad.addColorStop(0.5, 'rgba(168, 85, 247, 0.15)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 140, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 1.5);
      ctx.stroke();
      ctx.restore();
    }

    // Render Portals
    portalsRef.current.forEach((p) => {
      ctx.save();
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 15;
      ctx.fillStyle = p.color;

      ctx.beginPath();
      ctx.arc(p.x1, p.y1, p.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x2, p.y2, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });


    // Render Bumpers & Twists Obstacles
    bumpersRef.current.forEach((b) => {
      ctx.save();
      if (b.type === 'duck') {
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🦆', b.x, b.y);
      } else if (b.type === 'box') {
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('📦', b.x, b.y);
      } else if (b.type === 'banana') {
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🍌', b.x, b.y);
      } else {
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ea580c';
        ctx.strokeStyle = '#fed7aa';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });


    
    // Render Cinematic Bars for Drama Mode
    if (activeTwist?.id === 'drama_mode') {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, CANVAS_WIDTH, 40);
      ctx.fillRect(0, CANVAS_HEIGHT - 40, CANVAS_WIDTH, 40);
    }
    
    // Render Boss

    if (bossRef.current) {
      const boss = bossRef.current;
      ctx.save();
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 20;

      // Boss Body
      ctx.fillStyle = '#b45309';
      ctx.fillRect(boss.x, boss.y, boss.width, boss.height);

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.strokeRect(boss.x, boss.y, boss.width, boss.height);

      // Boss Eye
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(boss.x + 20, boss.y + 20, boss.width - 40, 20);

      // Boss HP Bar
      const hpPct = Math.max(0, boss.hp / boss.maxHp);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(boss.x, boss.y - 14, boss.width, 8);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(boss.x, boss.y - 14, boss.width * hpPct, 8);
      ctx.restore();
    }

    // Render Lasers
    lasersRef.current.forEach((l) => {
      ctx.save();
      ctx.shadowColor = l.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = l.color;
      ctx.fillRect(l.x - 12, l.y - 3, 24, 6);
      ctx.restore();
    });

    // Render Paddles
    const drawPaddle = (p: Paddle, isUserPaddle: boolean) => {
      ctx.save();
      const skin = isUserPaddle ? getSkinById(equippedSkinId) : null;

      if (p.frozenMs && p.frozenMs > 0) {
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 15;
        ctx.fillStyle = '#38bdf8';
      } else if (skin) {
        ctx.shadowColor = skin.glowColor;
        ctx.shadowBlur = 16;
        const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.height);
        grad.addColorStop(0, skin.primaryColor);
        grad.addColorStop(1, skin.secondaryColor);
        ctx.fillStyle = grad;
      } else {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = p.color;
      }

      if (p.isSplit) {
        const segH = p.height * 0.4;
        ctx.fillRect(p.x, p.y, p.width, segH);
        ctx.fillRect(p.x, p.y + p.height - segH, p.width, segH);
      } else {
        ctx.fillRect(p.x, p.y, p.width, p.height);

        // Highlight stroke for custom skins
        if (skin && (!p.frozenMs || p.frozenMs <= 0)) {
          ctx.strokeStyle = skin.primaryColor;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(p.x, p.y, p.width, p.height);
        }
      }

      // Laser Mount Indicator
      if (p.hasLaser) {
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(p.x - 2, p.y + p.height / 2 - 4, 6, 8);
      }
      ctx.restore();
    };

    const isP1User = gameMode !== 'online' || multiplayerRole === 'player1';
    const isP2User = gameMode === 'online' && multiplayerRole === 'player2';

    drawPaddle(p1Ref.current, isP1User);
    drawPaddle(p2Ref.current, isP2User);

    // Render Balls
    const isPhantom = activeTwist?.id === 'phantom_ball';
    const isBallVisible = !isPhantom || Math.floor(Date.now() / 2000) % 2 === 1;

    ballsRef.current.forEach((ball) => {
      ctx.save();

      // Render Trail (Always visible so player sees ghost trail!)
      ball.trail.forEach((t) => {
        ctx.fillStyle = ball.color;
        ctx.globalAlpha = t.alpha * (isPhantom ? 0.9 : 0.4);
        ctx.beginPath();
        ctx.arc(t.x, t.y, ball.radius * (isPhantom ? 0.9 : 0.7), 0, Math.PI * 2);
        ctx.fill();
      });

      if (isBallVisible) {
        ctx.globalAlpha = 1.0;
        ctx.shadowColor = ball.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = ball.color;

        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();

        // White inner core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });

    // Render Fog of War Overlay
    if (activeTwist?.id === 'fog_of_war') {
      ctx.save();
      const fogGrad = ctx.createLinearGradient(
        CANVAS_WIDTH * 0.25,
        0,
        CANVAS_WIDTH * 0.75,
        0
      );
      fogGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
      fogGrad.addColorStop(0.3, 'rgba(15, 23, 42, 0.96)');
      fogGrad.addColorStop(0.7, 'rgba(15, 23, 42, 0.96)');
      fogGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.restore();
    }

    // Render Particles
    particlesRef.current.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.restore();
  };

  // Touch Handlers for mobile & desktop drag
  const getTouchCoords = (t: React.Touch, rect: DOMRect) => {
    const scale = Math.min(rect.width / CANVAS_WIDTH, rect.height / CANVAS_HEIGHT);
    if (scale === 0) return { x: 0, y: 0 };
    const drawWidth = CANVAS_WIDTH * scale;
    const drawHeight = CANVAS_HEIGHT * scale;
    const offsetX = (rect.width - drawWidth) / 2;
    const offsetY = (rect.height - drawHeight) / 2;

    const x = (t.clientX - rect.left - offsetX) / scale;
    const y = (t.clientY - rect.top - offsetY) / scale;
    return { x, y };
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    Array.from(e.touches).forEach((t: React.Touch) => {
      const { x, y } = getTouchCoords(t, rect);
      if (x < CANVAS_WIDTH / 2) {
        touchP1Y.current = y;
      } else {
        touchP2Y.current = y;
      }
    });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    Array.from(e.touches).forEach((t: React.Touch) => {
      const { x, y } = getTouchCoords(t, rect);
      if (x < CANVAS_WIDTH / 2) {
        touchP1Y.current = y;
      } else {
        touchP2Y.current = y;
      }
    });
  };

  const handleTouchEnd = () => {
    touchP1Y.current = null;
    touchP2Y.current = null;
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-full flex items-center justify-center bg-slate-950 relative overflow-hidden select-none"
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="w-full h-full object-contain max-h-full cursor-pointer touch-none shadow-2xl"
      />
    </div>
  );
};
