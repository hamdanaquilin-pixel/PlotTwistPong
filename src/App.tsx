/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  GameMode,
  PlotTwist,
  PlotTwistId,
  GameSettings,
  Achievement,
  MultiplayerRoomState,
} from './types';
import { PLOT_TWISTS, getRandomTwist } from './utils/twists';
import { STORY_CHAPTERS } from './utils/story';
import {
  getStoredSettings,
  saveSettings,
  getHighScore,
  saveHighScore,
  getUnlockedChapter,
  unlockChapter,
  getAchievements,
  unlockAchievement,
} from './utils/storage';
import { soundManager } from './utils/audio';
import { initPongSDK } from './utils/sdk';

import { AndroidFrame } from './components/AndroidFrame';
import { HeaderBar } from './components/HeaderBar';
import { PongCanvas } from './components/PongCanvas';
import { MainMenu } from './components/MainMenu';
import { TwistBannerOverlay } from './components/StoryModal';
import { MatchResultModal } from './components/MatchResultModal';
import { TutorialModal } from './components/TutorialModal';
import { TouchControls } from './components/TouchControls';
import { TwistLab } from './components/TwistLab';
import { AchievementsModal } from './components/AchievementsModal';
import { SettingsModal } from './components/SettingsModal';
import { CustomizeShopModal } from './components/CustomizeShopModal';
import { DailyRewardsModal } from './components/DailyRewardsModal';
import { AnnouncerOverlay } from './components/AnnouncerOverlay';
import { StatsModal } from './components/StatsModal';
import { ThemesModal } from './components/ThemesModal';
import { AccountModal } from './components/AccountModal';
import { MultiplayerMatchmakingModal } from './components/MultiplayerMatchmakingModal';
import { CustomChaosModal } from './components/CustomChaosModal';
import { DEFAULT_CUSTOM_CHAOS } from './types';
import { subscribeToAuth, loadUserData, saveUserData } from './utils/firebase';
import { updateGameStats } from './utils/storage';

export default function App() {
  const [view, setView] = useState<'menu' | 'match' | 'twist_lab' | 'achievements'>('menu');
  const [activeModal, setActiveModal] = useState<
    'settings' | 'customize' | 'daily_rewards' | 'stats' | 'themes' | 'account' | 'matchmaking' | 'custom_chaos' | null
  >(null);
  const matchStartTimeRef = useRef<number>(Date.now());
  const [gameMode, setGameMode] = useState<GameMode>('arcade');
  const [chaosMeter, setChaosMeter] = useState<number>(0);
  const [settings, setSettings] = useState<GameSettings>(getStoredSettings());
  const [highScore, setHighScore] = useState<number>(getHighScore());
  const [unlockedChapter, setUnlockedChapter] = useState<number>(getUnlockedChapter());
  const [achievements, setAchievements] = useState<Achievement[]>(getAchievements());
  const [userAccount, setUserAccount] = useState<{
    uid: string;
    displayName: string | null;
    email: string | null;
    photoURL: string | null;
  } | null>(null);

  // Match State
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeTwist, setActiveTwist] = useState<PlotTwist | null>(null);
  const [twistTimeLeft, setTwistTimeLeft] = useState<number>(0);
  const [twistBanner, setTwistBanner] = useState<PlotTwist | null>(null);
  const [isTwistPaused, setIsTwistPaused] = useState(false);
  const [twistPauseSeconds, setTwistPauseSeconds] = useState<number>(3.0);

  // Multiplayer State
  const [multiplayerState, setMultiplayerState] = useState<MultiplayerRoomState>({
    code: null,
    role: null,
    status: 'idle',
  });

  // Result & Tutorial Modals State
  const [matchResult, setMatchResult] = useState<{
    open: boolean;
    isWin: boolean;
    p1Score: number;
    p2Score: number;
  } | null>(null);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  // Timers
  const twistIntervalRef = useRef<number | null>(null);
  const twistDurationRef = useRef<number | null>(null);
  const twistPauseIntervalRef = useRef<number | null>(null);

  const touchStateRef = useRef({ p1Up: false, p1Down: false, p2Up: false, p2Down: false });
  const fireLaserRef = useRef<(owner: 'player1' | 'player2') => void>();
  const activeConnectionAttemptRef = useRef<number>(0);

  // Custom Embed/Iframe SDK initialization
  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    const cleanupSDK = initPongSDK(
      () => settingsRef.current,
      (fn) => {
        setSettings((prev) => {
          const next = fn(prev);
          saveSettings(next);
          return next;
        });
      }
    );
    return cleanupSDK;
  }, []);

  // CrazyGames SDK Init
  useEffect(() => {
    const initCrazyGames = async () => {
      if (window.CrazyGames?.SDK) {
        try {
          if (!(window as any).CrazyGamesSDKInitializing && !(window as any).CrazyGamesSDKInitialized) {
            (window as any).CrazyGamesSDKInitializing = true;
            await window.CrazyGames.SDK.init();
            (window as any).CrazyGamesSDKInitialized = true;
            console.log('CrazyGames SDK initialized');
          } else {
             // Wait for initialization to complete if it's in progress
             while((window as any).CrazyGamesSDKInitializing && !(window as any).CrazyGamesSDKInitialized) {
                 await new Promise(r => setTimeout(r, 100));
             }
          }
          
          if (window.CrazyGames.SDK.game) {
            // Check initial mute state
            const initialSettings = window.CrazyGames.SDK.game.settings;
            if (initialSettings && typeof initialSettings.muteAudio !== 'undefined') {
              const isMuted = !!initialSettings.muteAudio;
              soundManager.setMuted(isMuted);
              soundManager.toggleMusic(isMuted);
              setSettings((prev) => ({ ...prev, soundEnabled: !isMuted }));
            }
            
            // Listen for mute state changes
            if (window.CrazyGames.SDK.game.addSettingsChangeListener) {
              window.CrazyGames.SDK.game.addSettingsChangeListener((newSettings: any) => {
                if (newSettings && typeof newSettings.muteAudio !== 'undefined') {
                  const isMuted = !!newSettings.muteAudio;
                  soundManager.setMuted(isMuted);
                  soundManager.toggleMusic(isMuted);
                  setSettings((prev) => ({ ...prev, soundEnabled: !isMuted }));
                }
              });
            }
          }

          // Re-load settings/scores/etc in case data became available after init
          setSettings((prev) => {
            const stored = getStoredSettings();
            // preserve any mute state set from crazygames settings init above
            return {
              ...stored,
              soundEnabled: prev.soundEnabled,
            };
          });
          setHighScore(getHighScore());
          setUnlockedChapter(getUnlockedChapter());
          setAchievements(getAchievements());

          // Handle invite link if present
          let joinedRoomCode = null;
          if (window.CrazyGames.SDK.game?.inviteLinkParams?.roomCode) {
            joinedRoomCode = window.CrazyGames.SDK.game.inviteLinkParams.roomCode;
          } else {
            const urlParams = new URLSearchParams(window.location.search);
            const urlRoom = urlParams.get('roomCode');
            if (urlRoom) joinedRoomCode = urlRoom;
          }

          if (joinedRoomCode) {
            handleJoinOnlineGame(joinedRoomCode);
            setActiveModal('matchmaking');
          }
        } catch (e) {
          console.error('Failed to initialize CrazyGames SDK', e);
        }
      }
    };
    initCrazyGames();
  }, []);

  // Subscribe to Firebase Auth state + local stored profile
  useEffect(() => {
    const savedLocalUser = localStorage.getItem('pong_user_account');
    if (savedLocalUser) {
      try {
        const parsed = JSON.parse(savedLocalUser);
        if (parsed && parsed.displayName) {
          setUserAccount(parsed);
        }
      } catch (e) {}
    }

    const unsubscribe = subscribeToAuth(async (user) => {
      if (user) {
        const uAcc = {
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
        };
        setUserAccount(uAcc);
        localStorage.setItem('pong_user_account', JSON.stringify(uAcc));
        const cloudData = await loadUserData(user.uid);
        if (cloudData) {
          setSettings((prev) => {
            const merged = { ...prev, ...cloudData };
            saveSettings(merged);
            return merged;
          });
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Update Settings
  const handleUpdateSettings = (newSettings: GameSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
    
    // Sync with SoundManager
    if (typeof newSettings.soundEnabled !== 'undefined') {
      soundManager.setMuted(!newSettings.soundEnabled);
      soundManager.toggleMusic(!newSettings.soundEnabled);
    }
    if (typeof newSettings.soundVolume !== 'undefined') {
      soundManager.setVolume(newSettings.soundVolume);
    }

    if (userAccount) {
      saveUserData(userAccount.uid, newSettings);
    }
  };

  // Trigger explicit plot twist with non-blocking 4-second translucent banner
  const triggerTwist = useCallback(
    (twistId?: PlotTwistId) => {
      let twist: PlotTwist;
      if (twistId && PLOT_TWISTS[twistId]) {
        twist = PLOT_TWISTS[twistId];
      } else {
        twist = getRandomTwist(settings.twistsEnabled, settings.customChaos);
      }

      setActiveTwist(twist);
      setTwistBanner(twist);

      // Auto-hide translucent banner after 4 seconds
      if (twistPauseIntervalRef.current) clearInterval(twistPauseIntervalRef.current);
      twistPauseIntervalRef.current = window.setTimeout(() => {
        setTwistBanner(null);
      }, 4000);

      // Broadcast twist to multiplayer peer if active
      if (gameMode === 'online') {
        import('./utils/multiplayer').then(({ mpManager }) => {
          mpManager.triggerTwist(twist.id);
        });
      }

      // Twist duration countdown
      if (twist.durationMs > 0) {
        setTwistTimeLeft(twist.durationMs);
        if (twistDurationRef.current) clearInterval(twistDurationRef.current);

        const startTime = Date.now();
        twistDurationRef.current = window.setInterval(() => {
          const elapsed = Date.now() - startTime;
          const remaining = twist.durationMs - elapsed;
          if (remaining <= 0) {
            setActiveTwist(null);
            setTwistTimeLeft(0);
            if (twistDurationRef.current) clearInterval(twistDurationRef.current);
          } else {
            setTwistTimeLeft(remaining);
          }
        }, 300);
      } else {
        setTwistTimeLeft(0);
      }
    },
    [settings.twistsEnabled, gameMode]
  );

  // Initialize WebSocket Multiplayer listener
  useEffect(() => {
    let active = true;
    import('./utils/multiplayer').then(({ mpManager }) => {
      if (!active) return;
      mpManager.addOnMessage('app', (msg) => {
        if (msg.type === 'ROOM_CREATED') {
          setMultiplayerState({
            code: msg.code || null,
            role: 'player1',
            status: 'hosting',
          });
        } else if (msg.type === 'ROOM_JOINED') {
          setMultiplayerState({
            code: msg.code || null,
            role: 'player2',
            status: 'connected',
          });
          handleStartMode('online');
        } else if (msg.type === 'GUEST_JOINED') {
          setMultiplayerState((prev) => ({
            ...prev,
            status: 'connected',
          }));
          handleStartMode('online');
        } else if (msg.type === 'ERROR') {
          setMultiplayerState((prev) => ({
            ...prev,
            status: 'error',
            errorMessage: msg.message || 'Multiplayer error',
          }));
        } else if (msg.type === 'TRIGGER_TWIST') {
          if (msg.payload && msg.payload.twistId) {
            triggerTwist(msg.payload.twistId);
          }
        }
      });

      mpManager.addOnDisconnect('app', (message) => {
        setMultiplayerState({
          code: null,
          role: null,
          status: 'error',
          errorMessage: message,
        });
        setView('menu');
      });
    });

    return () => {
      active = false;
      import('./utils/multiplayer').then(({ mpManager }) => {
        mpManager.removeOnMessage('app');
        mpManager.removeOnDisconnect('app');
      });
    };
  }, [triggerTwist]);

  const handleHostOnlineGame = async () => {
    activeConnectionAttemptRef.current += 1;
    const currentAttempt = activeConnectionAttemptRef.current;

    const { mpManager } = await import('./utils/multiplayer');
    setMultiplayerState({ code: null, role: null, status: 'connecting' });
    const connected = await mpManager.connect();

    if (currentAttempt !== activeConnectionAttemptRef.current) return;

    if (connected) {
      mpManager.hostRoom();
    } else {
      setMultiplayerState({
        code: null,
        role: null,
        status: 'error',
        errorMessage: 'Unable to connect to multiplayer server.',
      });
    }
  };

  const handleMatchmakeOnlineGame = async () => {
    activeConnectionAttemptRef.current += 1;
    const currentAttempt = activeConnectionAttemptRef.current;

    const { mpManager } = await import('./utils/multiplayer');
    setMultiplayerState({ code: null, role: null, status: 'matchmaking' });
    const connected = await mpManager.connect();

    if (currentAttempt !== activeConnectionAttemptRef.current) return;

    if (connected) {
      mpManager.startMatchmaking();
    } else {
      setMultiplayerState({
        code: null,
        role: null,
        status: 'error',
        errorMessage: 'Unable to connect to multiplayer server.',
      });
    }
  };

  const handleJoinOnlineGame = async (code: string) => {
    activeConnectionAttemptRef.current += 1;
    const currentAttempt = activeConnectionAttemptRef.current;

    const { mpManager } = await import('./utils/multiplayer');
    setMultiplayerState({ code, role: null, status: 'joining' });
    const connected = await mpManager.connect();

    if (currentAttempt !== activeConnectionAttemptRef.current) return;

    if (connected) {
      mpManager.joinRoom(code);
    } else {
      setMultiplayerState({
        code: null,
        role: null,
        status: 'error',
        errorMessage: 'Unable to connect to multiplayer server.',
      });
    }
  };

  const handleCancelMultiplayer = async () => {
    activeConnectionAttemptRef.current += 1;
    const { mpManager } = await import('./utils/multiplayer');
    mpManager.disconnect();
    setMultiplayerState({ code: null, role: null, status: 'idle' });
  };

  // Automatic Plot Twist Spawner (Arcade, Chaos & Multiplayer)
  useEffect(() => {
    if (view === 'match' && !isPaused && (gameMode === 'arcade' || gameMode === 'chaos' || gameMode === 'twoplayer')) {
      let intervalMs = settings.twistFrequencySeconds * 1000;
      if (gameMode === 'chaos') {
        if (chaosMeter >= 100) intervalMs = 3000;
        else if (chaosMeter >= 50) intervalMs = 5000;
        else intervalMs = 8000;
      }
      twistIntervalRef.current = window.setInterval(() => {
        triggerTwist();
      }, intervalMs);
    } else {
      if (twistIntervalRef.current) clearInterval(twistIntervalRef.current);
    }

    return () => {
      if (twistIntervalRef.current) clearInterval(twistIntervalRef.current);
    };
  }, [view, gameMode, isPaused, settings.twistFrequencySeconds, triggerTwist, chaosMeter]);

  // Start Mode
  const triggerMidgameAd = (onComplete: () => void) => {
    let completed = false;
    const safeComplete = () => {
      if (!completed) {
        completed = true;
        try {
          onComplete();
        } catch (err) {
          console.error('Error executing triggerMidgameAd callback:', err);
        }
      }
    };

    // Bypass ads if not running on the CrazyGames domain (e.g., in development sandbox or localhost)
    const isCrazyGamesDomain = typeof window !== 'undefined' && 
      (window.location.hostname.includes('crazygames') || window.location.hostname.includes('crazy.games'));

    if (!isCrazyGamesDomain || !(window as any).CrazyGamesSDKInitialized || !window.CrazyGames?.SDK?.ad) {
      safeComplete();
      return;
    }

    // Safety timeout of 600ms: if CrazyGames SDK hangs or is blocked, continue game anyway.
    const timeoutId = setTimeout(() => {
      console.warn('CrazyGames ad request timed out or was blocked. Proceeding seamlessly.');
      safeComplete();
    }, 600);

    try {
      window.CrazyGames.SDK.ad.requestAd('midgame', {
        adFinished: () => {
          clearTimeout(timeoutId);
          safeComplete();
        },
        adError: (err: any) => {
          console.error('Error midgame ad:', err);
          clearTimeout(timeoutId);
          safeComplete();
        },
        adStarted: () => {
          console.log('Start midgame ad');
        },
      });
    } catch (e) {
      console.error('CrazyGames SDK requestAd crashed:', e);
      clearTimeout(timeoutId);
      safeComplete();
    }
  };

  const handleStartMode = (mode: GameMode) => {
    matchStartTimeRef.current = Date.now();
    setGameMode(mode);
    setP1Score(0);
    setP2Score(0);
    setChaosMeter(0);
    setActiveTwist(null);
    setIsPaused(false);
    setMatchResult(null);

    setView('match');
    // Trigger initial twist after 2s
    setTimeout(() => triggerTwist(), 2000);
  };

  // Score Event Handler
  const handleScore = (scorer: 'player1' | 'player2') => {
    const newP1 = scorer === 'player1' ? p1Score + 1 : p1Score;
    const newP2 = scorer === 'player2' ? p2Score + 1 : p2Score;

    setP1Score(newP1);
    setP2Score(newP2);

    const targetScore = settings.targetGoals || 5;

    // Check Match Win Condition based on configurable Target Goals (default 5)
    if (newP1 >= targetScore || newP2 >= targetScore) {
      const isLocalUserP2 = gameMode === 'online' && multiplayerState.role === 'player2';
      const isWin = isLocalUserP2 ? newP2 >= targetScore : newP1 >= targetScore;

      // Track games played, win count, and total played duration
      const durationSeconds = Math.max(1, Math.round((Date.now() - matchStartTimeRef.current) / 1000));
      updateGameStats({
        gamesPlayed: 1,
        wins: isWin ? 1 : 0,
        secondsPlayed: durationSeconds,
      });

      // Save high score record & achievements
      const isNewRecord = saveHighScore(Math.max(newP1, newP2));
      if (isNewRecord) setHighScore(getHighScore());
      if (isWin) {
        unlockAchievement('first_win');
        setAchievements(getAchievements());
      }

      // Calculate coins (min 5, max 50) based on user goals
      const userGoals = isLocalUserP2 ? newP2 : newP1;
      const goalRatio = Math.min(1, Math.max(0, userGoals / targetScore));
      const rewardCoins = Math.min(50, Math.max(5, Math.round(goalRatio * 35 + (isWin ? 15 : 5))));

      handleUpdateSettings({
        ...settings,
        coins: (settings.coins ?? 100) + rewardCoins,
      });

      setIsPaused(true);
      
    if ((window as any).CrazyGames && (window as any).CrazyGames.SDK) {
        (window as any).CrazyGames.SDK.game.gameplayStop();
    }
    setMatchResult({
        open: true,
        isWin,
        p1Score: newP1,
        p2Score: newP2,
      });
    }
  };

  // Achievement unlock triggers
  const handleBossDefeated = () => {
    unlockAchievement('boss_slayer');
    setAchievements(getAchievements());
  };

  const handleMultiballScore = () => {
    unlockAchievement('multi_ball_ace');
    setAchievements(getAchievements());
  };

  const handleLaserStun = () => {
    unlockAchievement('laser_sniper');
    setAchievements(getAchievements());
  };

  const isMobileDevice = typeof window !== 'undefined' && window.innerWidth <= 768;
  const showFrame = settings.showMobileFrame && !isMobileDevice;

  return (
    <AndroidFrame
      showFrame={showFrame}
      onToggleFrame={() =>
        handleUpdateSettings({ ...settings, showMobileFrame: !settings.showMobileFrame })
      }
    >
      {/* 1. Main Menu View */}
      {view === 'menu' && (
        <MainMenu
          onStartMode={handleStartMode}
          onOpenTwistLab={() => setView('twist_lab')}
          onOpenAchievements={() => setView('achievements')}
          onOpenSettings={() => setActiveModal('settings')}
          onOpenCustomize={() => setActiveModal('customize')}
          onOpenDailyRewards={() => setActiveModal('daily_rewards')}
          onOpenTutorial={() => setIsTutorialOpen(true)}
          onOpenStats={() => setActiveModal('stats')}
          onOpenThemes={() => setActiveModal('themes')}
          onOpenAccount={() => setActiveModal('account')}
          onOpenMatchmaking={() => setActiveModal('matchmaking')}
          onMatchmakeGame={() => {
            setActiveModal('matchmaking');
            handleMatchmakeOnlineGame();
          }}
          onOpenCustomChaos={() => setActiveModal('custom_chaos')}
          unlockedChapter={unlockedChapter}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onHostOnlineGame={handleHostOnlineGame}
          onJoinOnlineGame={handleJoinOnlineGame}
          multiplayerState={multiplayerState}
          onCancelMultiplayer={handleCancelMultiplayer}
          userAccount={userAccount}
        />
      )}

      {/* 2. Twist Lab View */}
      {view === 'twist_lab' && (
        <TwistLab
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onBack={() => setView('menu')}
          onTestTwist={(twistId) => {
            setView('match');
            triggerTwist(twistId);
          }}
        />
      )}

      {/* 3. Achievements Hall of Fame View */}
      {view === 'achievements' && (
        <AchievementsModal
          achievements={achievements}
          highScore={highScore}
          onBack={() => setView('menu')}
        />
      )}

      {/* 4. Match Playing View */}
      {view === 'match' && (
        <div className="w-full h-full flex flex-col relative bg-slate-950 overflow-hidden">
          {/* Header Bar */}
          <HeaderBar
            score1={p1Score}
            score2={p2Score}
            name1={gameMode === 'online' && multiplayerState.role === 'player2' ? 'Player 1' : settings.playerName || 'You'}
            name2={
              gameMode === 'online'
                ? 'Online Friend'
                : gameMode === 'twoplayer'
                ? 'Player 2'
                : 'AI Bot'
            }
            activeTwist={activeTwist}
            twistTimeLeft={twistTimeLeft}
            isPaused={isPaused || isTwistPaused}
            onTogglePause={() => setIsPaused(!isPaused)}
            soundEnabled={settings.soundEnabled}
            onToggleSound={() => {
              const isMuted = soundManager.toggleMute();
              handleUpdateSettings({
                ...settings,
                soundEnabled: !isMuted,
              });
            }}
            onTriggerRandomTwist={() => triggerTwist()}
            modeTitle={
              gameMode === 'online'
                ? `ONLINE (${multiplayerState.role === 'player1' ? 'HOST' : 'GUEST'})`
                : gameMode === 'chaos'
                ? '🔥 CHAOS MODE'
                : gameMode.toUpperCase()
            }
            gameMode={gameMode}
            chaosMeter={chaosMeter}
          />

          {/* Canvas Area */}
          <div className="w-full flex-1 relative overflow-hidden">
            <PongCanvas
              gameMode={gameMode}
              aiDifficulty={settings.aiDifficulty}
              activeTwist={activeTwist}
              isPaused={isPaused || isTwistPaused || !!matchResult}
              touchSensitivity={settings.touchSensitivity}
              onScore={handleScore}
              p1Score={p1Score}
              p2Score={p2Score}
              onBossDefeated={handleBossDefeated}
              onMultiballScore={handleMultiballScore}
              onLaserStun={handleLaserStun}
              multiplayerRole={multiplayerState.role}
              equippedSkinId={settings.equippedSkinId}
              theme={settings.theme}
              announcerEnabled={settings.announcerEnabled}
              announcerPersonality={settings.announcerPersonality}
              customChaos={settings.customChaos}
              onChaosMeterUpdate={setChaosMeter}
              touchStateRef={touchStateRef}
              onRegisterFireLaser={(fn) => {
                fireLaserRef.current = fn;
              }}
            />

            {/* Random Announcer Commentary Display */}
            <AnnouncerOverlay />

            {/* Mobile Touch Overlay */}
            <TouchControls
              gameMode={gameMode}
              hasLaser={activeTwist?.id === 'laser_cannon'}
              onFireLaserP1={() => fireLaserRef.current?.('player1')}
              onFireLaserP2={() => fireLaserRef.current?.('player2')}
              onP1UpStart={() => { touchStateRef.current.p1Up = true; }}
              onP1UpEnd={() => { touchStateRef.current.p1Up = false; }}
              onP1DownStart={() => { touchStateRef.current.p1Down = true; }}
              onP1DownEnd={() => { touchStateRef.current.p1Down = false; }}
              onP2UpStart={() => { touchStateRef.current.p2Up = true; }}
              onP2UpEnd={() => { touchStateRef.current.p2Up = false; }}
              onP2DownStart={() => { touchStateRef.current.p2Down = true; }}
              onP2DownEnd={() => { touchStateRef.current.p2Down = false; }}
              settings={settings}
              multiplayerRole={multiplayerState.role}
            />

            {/* Active Plot Twist Announcement Banner with 3-Second Countdown */}
            {twistBanner && (
              <TwistBannerOverlay
                twist={twistBanner}
                pauseSecondsLeft={twistPauseSeconds}
                onDismiss={() => {
                  setIsTwistPaused(false);
                  setTwistBanner(null);
                }}
              />
            )}

            {/* Pause Menu Overlay */}
            {isPaused && !matchResult && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-40 flex flex-col items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-xs w-full text-center shadow-2xl flex flex-col gap-3">
                  <h3 className="text-xl font-black text-slate-100 uppercase tracking-wide">
                    MATCH PAUSED
                  </h3>
                  <button
                    onClick={() => setIsPaused(false)}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow cursor-pointer"
                  >
                    Resume Match
                  </button>
                  <button
                    onClick={() => triggerTwist()}
                    className="w-full py-2.5 bg-purple-900 hover:bg-purple-800 text-purple-200 font-bold text-xs rounded-xl border border-purple-700/50 cursor-pointer"
                  >
                    Force Plot Twist!
                  </button>
                  <button
                    onClick={() => setView('menu')}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Quit to Main Menu
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Match Win / Defeat Modal with Coin Rewards */}
      {matchResult?.open && (
        <MatchResultModal
          isOpen={matchResult.open}
          isWin={matchResult.isWin}
          p1Score={matchResult.p1Score}
          p2Score={matchResult.p2Score}
          targetGoals={settings.targetGoals || 5}
          gameMode={gameMode}
          onPlayAgain={() => {
            triggerMidgameAd(() => {
              setMatchResult(null);
              setP1Score(0);
              if ((window as any).CrazyGames && (window as any).CrazyGames.SDK) {
                  (window as any).CrazyGames.SDK.game.gameplayStart();
              }
              setP2Score(0);
              setIsPaused(false);
            });
          }}
          onReturnHome={() => {
            triggerMidgameAd(() => {
              setMatchResult(null);
              setView('menu');
              if ((window as any).CrazyGames && (window as any).CrazyGames.SDK) {
                  (window as any).CrazyGames.SDK.game.gameplayStop();
              }
            });
          }}
        />
      )}

      {/* Tutorial Controls Modal for Mobile & Desktop */}
      <TutorialModal
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      {/* Global System Modals */}
      <SettingsModal
        isOpen={activeModal === 'settings'}
        onClose={() => setActiveModal(null)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenThemes={() => setActiveModal('themes')}
      />

      <CustomizeShopModal
        isOpen={activeModal === 'customize'}
        onClose={() => setActiveModal(null)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      <DailyRewardsModal
        isOpen={activeModal === 'daily_rewards'}
        onClose={() => setActiveModal(null)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      <StatsModal
        isOpen={activeModal === 'stats'}
        onClose={() => setActiveModal(null)}
      />

      <ThemesModal
        isOpen={activeModal === 'themes'}
        onClose={() => setActiveModal(null)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      <AccountModal
        isOpen={activeModal === 'account'}
        onClose={() => setActiveModal(null)}
        onUserChanged={(session) => {
          if (session?.username) {
            handleUpdateSettings({ ...settings, playerName: session.username });
          }
        }}
      />

      <MultiplayerMatchmakingModal
        isOpen={activeModal === 'matchmaking'}
        onClose={() => {
          setActiveModal(null);
          handleCancelMultiplayer();
        }}
        multiplayerState={multiplayerState}
        onHostGame={handleHostOnlineGame}
        onJoinGame={handleJoinOnlineGame}
        onMatchmakeGame={handleMatchmakeOnlineGame}
        onStartSimulatedMatch={() => {
          setActiveModal(null);
          handleStartMode('online');
        }}
      />

      <CustomChaosModal
        isOpen={activeModal === 'custom_chaos'}
        onClose={() => setActiveModal(null)}
        customChaos={settings.customChaos || DEFAULT_CUSTOM_CHAOS}
        onSaveChaos={(newConfig) => {
          handleUpdateSettings({ ...settings, customChaos: newConfig });
        }}
      />
    </AndroidFrame>
  );
}
