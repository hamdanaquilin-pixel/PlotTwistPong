import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Sparkles,
  Users,
  Beaker,
  Trophy,
  Cpu,
  Wifi,
  Copy,
  Check,
  ArrowRight,
  Radio,
  Loader2,
  Settings,
  Palette,
  Gift,
  Coins,
  User,
  LogOut,
  Target,
  HelpCircle,
  Bot,
  X,
  Flame,
  Activity,
  ShoppingBag,
  Sliders,
  Lock,
} from 'lucide-react';
import { GameMode, AIDifficulty, GameSettings, MultiplayerRoomState } from '../types';
import { t } from '../utils/i18n';
import { isDailyRewardAvailable } from './DailyRewardsModal';
import { signInWithGoogle, signOutUser } from '../utils/firebase';
import { MenuBackgroundPong } from './MenuBackgroundPong';
import { AITuneModal } from './AITuneModal';

interface MainMenuProps {
  onStartMode: (mode: GameMode) => void;
  onOpenTwistLab: () => void;
  onOpenAchievements: () => void;
  onOpenSettings: () => void;
  onOpenCustomize: () => void;
  onOpenDailyRewards: () => void;
  onOpenTutorial: () => void;
  onOpenStats?: () => void;
  onOpenThemes?: () => void;
  onOpenAccount?: () => void;
  onOpenMatchmaking?: () => void;
  onMatchmakeGame?: () => void;
  onOpenCustomChaos?: () => void;
  unlockedChapter: number;
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onHostOnlineGame: () => void;
  onJoinOnlineGame: (code: string) => void;
  multiplayerState: MultiplayerRoomState;
  onCancelMultiplayer: () => void;
  userAccount?: { displayName: string | null; email: string | null; photoURL: string | null } | null;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartMode,
  onOpenTwistLab,
  onOpenAchievements,
  onOpenSettings,
  onOpenCustomize,
  onOpenDailyRewards,
  onOpenTutorial,
  onOpenStats,
  onOpenThemes,
  onOpenAccount,
  onOpenMatchmaking,
  onMatchmakeGame,
  onOpenCustomChaos,
  unlockedChapter,
  settings,
  onUpdateSettings,
  onHostOnlineGame,
  onJoinOnlineGame,
  multiplayerState,
  onCancelMultiplayer,
  userAccount,
}) => {
  const [showJoinInput, setShowJoinInput] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [authEmailInput, setAuthEmailInput] = useState('player@gmail.com');
  const [authNameInput, setAuthNameInput] = useState(settings.playerName || 'Google Gamer');
  const [showAITuneModal, setShowAITuneModal] = useState(false);

  const currentLang = settings.language || 'en';
  const currentCoins = settings.coins ?? 100;
  const hasUnclaimedDaily = isDailyRewardAvailable(settings);

  const handleGoogleAuth = async () => {
    if (userAccount) {
      setShowGoogleModal(true);
      return;
    }

    try {
      setIsAuthLoading(true);
      const u = await signInWithGoogle();
      if (u && u.displayName) {
        onUpdateSettings({ ...settings, playerName: u.displayName });
        return;
      }
    } catch (err: any) {
      console.warn('Firebase login fallback triggered:', err);
      setShowGoogleModal(true);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleCustomGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = authNameInput.trim() || 'Google Player';
    const finalEmail = authEmailInput.trim() || 'user@gmail.com';
    const fakeAcc = {
      uid: 'user-' + Date.now(),
      displayName: finalName,
      email: finalEmail,
      photoURL: null,
    };
    localStorage.setItem('pong_user_account', JSON.stringify(fakeAcc));
    onUpdateSettings({ ...settings, playerName: finalName });
    setShowGoogleModal(false);
    window.location.reload();
  };

  const handleSignOutClick = async () => {
    try {
      await signOutUser();
    } catch (e) {}
    localStorage.removeItem('pong_user_account');
    setShowGoogleModal(false);
    window.location.reload();
  };

  const handleCopyCode = () => {
    if (multiplayerState.code) {
      navigator.clipboard.writeText(multiplayerState.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (joinCodeInput.trim().length >= 4) {
      onJoinOnlineGame(joinCodeInput.trim());
    }
  };

  return (
    <div className="w-full h-full bg-slate-950 text-slate-100 p-4 flex flex-col justify-between overflow-y-auto relative select-none">
      {/* Live AI vs AI Background Pong with Translucent Overlay */}
      <MenuBackgroundPong theme={settings.theme} />

      {/* Background Cyber Ambient Glow */}
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-cyan-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Controls Bar (Coins, Account, & Settings Gear) */}
      <div className="flex items-center justify-between z-10 max-w-sm mx-auto w-full pt-1 px-1 gap-2">
        {/* Left: Player Profile & Coins */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Coin Balance Counter */}
          <button
            onClick={onOpenCustomize}
            className="flex items-center gap-1.5 bg-slate-900/90 hover:bg-slate-850 border border-amber-500/40 hover:border-amber-400 px-2.5 py-1.5 rounded-full shadow-inner cursor-pointer transition-all active:scale-95"
            title="Click to open shop"
          >
            <Coins size={14} className="text-amber-400" />
            <span className="font-mono font-black text-amber-300 text-xs">
              {currentCoins.toLocaleString()}
            </span>
          </button>

          {/* Player Name / Account Handle */}
          <button
            onClick={() => {
              if (onOpenAccount) onOpenAccount();
              else onOpenSettings();
            }}
            className="flex items-center gap-1 bg-slate-900/90 border border-indigo-500/40 hover:border-indigo-400 px-2.5 py-1.5 rounded-full text-xs font-bold text-indigo-300 cursor-pointer transition-all active:scale-95"
            title="Click to manage account profile"
          >
            <User size={13} className="text-indigo-400" />
            <span className="truncate max-w-[70px] sm:max-w-[90px]">{settings.playerName || 'Player 1'}</span>
          </button>
        </div>

        {/* Right: Account & Settings Gear */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Custom Account System Button */}
          {onOpenAccount && (
            <button
              onClick={onOpenAccount}
              className="px-2.5 py-1.5 rounded-full border border-purple-500/50 bg-purple-950/80 hover:bg-purple-900 text-purple-200 text-xs font-bold transition-all cursor-pointer flex items-center gap-1 active:scale-95 shadow"
              title="Account System"
            >
              <User size={13} className="text-purple-400" />
              <span className="text-[11px]">Account</span>
            </button>
          )}

          {/* Settings Gear Button */}
          <button
            onClick={onOpenSettings}
            className="p-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer active:scale-95 shadow"
            title={t('settings', currentLang)}
          >
            <Settings size={16} />
          </button>
        </div>
      </div>

      {/* Hero Title Section */}
      <div className="flex flex-col items-center text-center mt-2 z-10">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 text-[11px] font-bold uppercase tracking-widest shadow-md mb-2"
        >
          <Sparkles size={13} className="text-amber-400 animate-spin" />
          <span>Unexpected Plot Twists</span>
        </motion.div>

        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 drop-shadow-sm">
          PLOT TWIST PONG
        </h1>
        <p className="text-xs text-slate-400 max-w-xs mt-1 font-medium">
          Pong but theres a Twist!
        </p>
      </div>

      {/* Main Feature Banner Row: Skins Shop & Daily Rewards */}
      <div className="grid grid-cols-2 gap-2 my-2 z-10 max-w-sm mx-auto w-full">
        <button
          onClick={onOpenCustomize}
          className="p-2.5 bg-gradient-to-r from-indigo-950/80 to-purple-950/80 hover:from-indigo-900/90 hover:to-purple-900/90 border border-indigo-500/40 rounded-2xl flex items-center justify-between text-left cursor-pointer transition-all shadow"
        >
          <div className="flex items-center gap-2">
            <Palette size={18} className="text-indigo-400" />
            <div>
              <span className="text-xs font-black text-indigo-200 block">
                {t('customize', currentLang)}
              </span>
              <span className="text-[10px] text-indigo-400">Paddle Skins & Glow</span>
            </div>
          </div>
        </button>

        <button
          onClick={onOpenDailyRewards}
          className="p-2.5 bg-gradient-to-r from-amber-950/80 to-orange-950/80 hover:from-amber-900/90 hover:to-orange-900/90 border border-amber-500/40 rounded-2xl flex items-center justify-between text-left cursor-pointer transition-all shadow relative"
        >
          <div className="flex items-center gap-2">
            <Gift size={18} className="text-amber-400" />
            <div>
              <span className="text-xs font-black text-amber-200 block">
                {t('dailyRewards', currentLang)}
              </span>
              <span className="text-[10px] text-amber-400">
                {hasUnclaimedDaily ? 'Claim Coins!' : '7-Day Streak'}
              </span>
            </div>
          </div>
        </button>
      </div>

      {/* Target Goal Limit Quick Selector */}
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-2.5 z-10 max-w-sm mx-auto w-full flex items-center justify-between shadow-lg my-1">
        <div className="flex items-center gap-2">
          <Target size={16} className="text-amber-400 animate-pulse" />
          <div className="text-left">
            <span className="text-[11px] font-black text-amber-200 block uppercase tracking-wide">
              Match Goal Limit
            </span>
            <span className="text-[10px] text-slate-400">First to {settings.targetGoals || 5} goals wins</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {[3, 5, 7, 10, 15, 21].map((cnt) => (
            <button
              key={cnt}
              onClick={() => onUpdateSettings({ ...settings, targetGoals: cnt })}
              className={`px-2 py-1 rounded-lg text-[10px] font-mono font-black transition-all cursor-pointer ${
                (settings.targetGoals || 5) === cnt
                  ? 'bg-amber-400 text-slate-950 font-black scale-105 shadow'
                  : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cnt}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Buttons Grid */}
      <div className="flex flex-col gap-2 my-2 z-10 max-w-sm mx-auto w-full">
        {/* CHAOS MODE Button Row with Explosion Tuning Gear */}
        <div className="flex items-center gap-2 w-full">
          <button
            onClick={() => onStartMode('chaos')}
            className="flex-1 p-3.5 bg-gradient-to-r from-red-600 via-amber-600 to-purple-600 hover:from-red-500 hover:via-amber-500 hover:to-purple-500 text-white rounded-2xl shadow-xl transition-all flex items-center justify-between cursor-pointer active:scale-98 border-2 border-amber-300/60 group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/15 -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-slate-950/80 border border-amber-300 flex items-center justify-center text-xl shadow-inner group-hover:scale-110 transition-transform">
                💥
              </div>
              <div className="text-left">
                <span className="text-sm font-black uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
                  <span>CHAOS MODE</span>
                  <Flame size={14} className="text-red-400 animate-bounce" />
                </span>
                <span className="text-[10px] text-amber-100/90 font-medium block">
                  Fill meter to 100% • Custom Physics & Drops
                </span>
              </div>
            </div>
            <Play size={20} className="fill-current text-amber-200 relative z-10" />
          </button>

          {/* Explosion / Customize Chaos Button */}
          {onOpenCustomChaos && (
            <button
              onClick={onOpenCustomChaos}
              className="h-[62px] px-3.5 rounded-2xl bg-gradient-to-br from-amber-500/20 via-red-500/20 to-purple-600/20 hover:from-amber-500/30 hover:to-purple-600/30 border-2 border-amber-400/60 text-amber-300 hover:text-amber-200 transition-all flex flex-col items-center justify-center cursor-pointer active:scale-95 shadow-lg group shrink-0 relative"
              title="Customize Chaos Parameters (Gravity, Wind, Lasers, Boss Chance...)"
            >
              <div className="relative">
                <Flame size={20} className="text-amber-400 group-hover:scale-125 transition-transform animate-pulse" />
                <Sliders size={11} className="text-slate-950 absolute -bottom-1 -right-1 bg-amber-400 rounded-full p-0.5 font-bold" />
              </div>
              <span className="text-[9px] font-black tracking-tighter text-amber-200 mt-0.5 uppercase">TUNE</span>
            </button>
          )}
        </div>

        {/* VS AI Match Button Row with AI Tuning Gear */}
        <div className="flex items-center gap-2 w-full">
          <button
            onClick={() => onStartMode('arcade')}
            className="flex-1 p-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-2xl shadow-xl transition-all flex items-center justify-between cursor-pointer active:scale-98 border border-indigo-400/40 group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-lg shadow-inner group-hover:scale-105 transition-transform">
                🤖
              </div>
              <div className="text-left">
                <span className="text-xs font-black uppercase tracking-wide block">
                  VS AI Match
                </span>
                <span className="text-[10px] text-indigo-200">
                  Single player vs AI • Target: {settings.targetGoals || 5} Goals
                </span>
              </div>
            </div>
            <Play size={18} className="fill-current text-indigo-200" />
          </button>
          
          <button
            onClick={() => setShowAITuneModal(true)}
            className="h-[62px] px-3.5 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-indigo-600/20 hover:from-indigo-500/30 hover:to-purple-600/30 border-2 border-indigo-400/60 text-indigo-300 hover:text-indigo-200 transition-all flex flex-col items-center justify-center cursor-pointer active:scale-95 shadow-lg group shrink-0 relative"
            title="Tune AI Difficulty"
          >
            <div className="relative">
              <Bot size={20} className="text-indigo-400 group-hover:scale-125 transition-transform" />
              <Sliders size={11} className="text-slate-950 absolute -bottom-1 -right-1 bg-indigo-400 rounded-full p-0.5 font-bold" />
            </div>
            <span className="text-[9px] font-black tracking-tighter text-indigo-200 mt-0.5 uppercase">TUNE</span>
          </button>
        </div>

        {/* 2-Player Local Dual Touch Button */}
        <button
          onClick={() => onStartMode('twoplayer')}
          className="w-full p-3 bg-slate-900 hover:bg-slate-800 text-slate-100 rounded-2xl shadow-lg transition-all flex items-center justify-between cursor-pointer active:scale-98 border border-slate-800 hover:border-slate-700 group"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-lg shadow-inner group-hover:scale-105 transition-transform">
              👥
            </div>
            <div className="text-left">
              <span className="text-xs font-black uppercase tracking-wide block">
                {t('twoPlayerMode', currentLang)}
              </span>
              <span className="text-[10px] text-slate-400">Play with friend on 1 screen • Target: {settings.targetGoals || 5}</span>
            </div>
          </div>
          <Users size={18} className="text-cyan-400" />
        </button>

        {/* Online Matchmaking Button */}
        {onMatchmakeGame && (
          <button
            onClick={onMatchmakeGame}
            className="w-full p-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-2xl shadow-xl transition-all flex items-center justify-between cursor-pointer active:scale-98 border border-emerald-400/40 group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-lg shadow-inner group-hover:scale-105 transition-transform">
                <Wifi size={18} className="text-white animate-pulse" />
              </div>
              <div className="text-left">
                <span className="text-xs font-black uppercase tracking-wide block">
                  Find Online Opponent
                </span>
                <span className="text-[10px] text-emerald-200">
                  Matchmake with players globally
                </span>
              </div>
            </div>
            <Play size={18} className="fill-current text-emerald-200" />
          </button>
        )}

        {/* Private Room (Translucent Coming Soon Dummy Box) */}
        <div
          className="w-full p-2.5 bg-slate-900/40 border border-slate-800/60 rounded-2xl flex items-center justify-between text-left opacity-60 relative select-none cursor-not-allowed"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-center text-lg">
              <Lock size={16} className="text-slate-500" />
            </div>
            <div className="text-left">
              <span className="text-xs font-black uppercase tracking-wide block text-slate-400">
                Private Room
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Coming Soon!</span>
            </div>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-400 bg-indigo-950/40 border border-indigo-900/40 px-2.5 py-0.5 rounded-lg shadow-inner">
            Coming Soon!
          </span>
        </div>
      </div>

      {/* Bottom Feature Navigation Grid */}
      <div className="grid grid-cols-2 xs:grid-cols-3 gap-2 z-10 max-w-sm mx-auto w-full mb-1">
        <button
          onClick={onOpenTwistLab}
          className="p-2.5 bg-slate-900/90 hover:bg-slate-800 border border-purple-500/30 hover:border-purple-400/50 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-slate-200 transition-all cursor-pointer shadow active:scale-95"
        >
          <Beaker size={15} className="text-purple-400 shrink-0" />
          <span className="truncate">{t('twistLab', currentLang)}</span>
        </button>

        <button
          onClick={onOpenAchievements}
          className="p-2.5 bg-slate-900/90 hover:bg-slate-800 border border-amber-500/30 hover:border-amber-400/50 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-slate-200 transition-all cursor-pointer shadow active:scale-95"
        >
          <Trophy size={15} className="text-amber-400 shrink-0" />
          <span className="truncate">{t('achievements', currentLang)}</span>
        </button>

        {/* Daily Rewards Button */}
        <button
          onClick={onOpenDailyRewards}
          className="p-2.5 bg-slate-900/90 hover:bg-slate-800 border border-amber-500/30 hover:border-amber-400/50 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-amber-200 transition-all cursor-pointer shadow relative active:scale-95"
        >
          <Gift size={15} className="text-amber-400 shrink-0" />
          <span className="truncate">{t('dailyRewards', currentLang)}</span>
          {hasUnclaimedDaily && (
            <span className="absolute top-2 right-2 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
          )}
        </button>

        {/* Paddle Shop */}
        <button
          onClick={onOpenCustomize}
          className="p-2.5 bg-slate-900/90 hover:bg-slate-800 border border-emerald-500/30 hover:border-emerald-400/50 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-emerald-200 transition-all cursor-pointer shadow active:scale-95"
        >
          <ShoppingBag size={15} className="text-emerald-400 shrink-0" />
          <span className="truncate">Shop</span>
        </button>

        {/* Statistics */}
        {onOpenStats && (
          <button
            onClick={onOpenStats}
            className="p-2.5 bg-slate-900/90 hover:bg-slate-800 border border-cyan-500/30 hover:border-cyan-400/50 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-cyan-200 transition-all cursor-pointer shadow active:scale-95"
          >
            <Activity size={15} className="text-cyan-400 shrink-0" />
            <span className="truncate">Stats</span>
          </button>
        )}

        {/* Themes */}
        {onOpenThemes && (
          <button
            onClick={onOpenThemes}
            className="p-2.5 bg-slate-900/90 hover:bg-slate-800 border border-indigo-500/30 hover:border-indigo-400/50 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-indigo-200 transition-all cursor-pointer shadow active:scale-95"
          >
            <Palette size={15} className="text-indigo-400 shrink-0" />
            <span className="truncate">Themes</span>
          </button>
        )}

        {/* How to Play */}
        <button
          onClick={onOpenTutorial}
          className="p-2.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-500/30 hover:border-slate-400/50 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-slate-200 transition-all cursor-pointer shadow active:scale-95"
        >
          <HelpCircle size={15} className="text-slate-400 shrink-0" />
          <span className="truncate">Tutorial</span>
        </button>

        {/* Coming Soon */}
        <button
          className="p-2.5 bg-slate-900/40 border border-slate-700/50 rounded-2xl flex items-center justify-center gap-1.5 text-[10px] font-bold text-slate-500 cursor-not-allowed shadow"
          disabled
        >
          <Lock size={12} className="text-slate-600 shrink-0" />
          <span className="truncate uppercase tracking-wider">Coming Soon!</span>
        </button>
      </div>

      {/* Google Account Sign-In / User Profile Modal */}
      <AnimatePresence>
        {showGoogleModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-indigo-500/30 rounded-3xl p-5 max-w-sm w-full shadow-2xl relative flex flex-col gap-4 text-center"
            >
              <button
                onClick={() => setShowGoogleModal(false)}
                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800/80 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>

              <div className="flex flex-col items-center gap-2 pt-2">
                <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-lg border border-slate-200">
                  <svg className="w-7 h-7" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                </div>

                <h3 className="text-lg font-black text-slate-100 uppercase tracking-wide">
                  {userAccount ? 'Your Google Profile' : 'Sign In with Google'}
                </h3>
                <p className="text-xs text-slate-400">
                  {userAccount
                    ? 'Manage your signed-in player account and synced high scores.'
                    : 'Connect your Google account or set your player profile.'}
                </p>
              </div>

              {userAccount ? (
                <div className="bg-slate-950/80 border border-emerald-500/30 rounded-2xl p-4 flex flex-col gap-3 text-left">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center font-bold text-emerald-300 text-sm">
                      {userAccount.displayName ? userAccount.displayName[0].toUpperCase() : 'G'}
                    </div>
                    <div className="overflow-hidden">
                      <span className="text-xs font-black text-emerald-200 block truncate">
                        {userAccount.displayName || 'Google User'}
                      </span>
                      <span className="text-[11px] text-slate-400 block truncate">
                        {userAccount.email || 'user@gmail.com'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex justify-end">
                    <button
                      onClick={handleSignOutClick}
                      className="w-full py-2 bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-300 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCustomGoogleSubmit} className="flex flex-col gap-3 text-left">
                  <div>
                    <label className="text-[11px] font-bold text-slate-300 uppercase block mb-1">
                      Display Name
                    </label>
                    <input
                      type="text"
                      required
                      value={authNameInput}
                      onChange={(e) => setAuthNameInput(e.target.value)}
                      placeholder="e.g. Google Gamer"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-bold focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-300 uppercase block mb-1">
                      Google Email
                    </label>
                    <input
                      type="email"
                      required
                      value={authEmailInput}
                      onChange={(e) => setAuthEmailInput(e.target.value)}
                      placeholder="e.g. user@gmail.com"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 mt-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black text-xs rounded-xl shadow-lg cursor-pointer transition-all flex items-center justify-center gap-2 uppercase tracking-wide"
                  >
                    <span>Continue with Google</span>
                    <ArrowRight size={15} />
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AITuneModal
        isOpen={showAITuneModal}
        onClose={() => setShowAITuneModal(false)}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
      />
    </div>
  );
};
