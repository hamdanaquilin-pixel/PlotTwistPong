import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Skull, Coins, RotateCcw, Home, Sparkles, Target } from 'lucide-react';
import { GameMode } from '../types';

interface MatchResultModalProps {
  isOpen: boolean;
  isWin: boolean;
  p1Score: number;
  p2Score: number;
  targetGoals: number;
  gameMode: GameMode;
  onPlayAgain: () => void;
  onReturnHome: () => void;
}

export const MatchResultModal: React.FC<MatchResultModalProps> = ({
  isOpen,
  isWin,
  p1Score,
  p2Score,
  targetGoals,
  gameMode,
  onPlayAgain,
  onReturnHome,
}) => {
  if (!isOpen) return null;

  // Coins Reward Calculation: minimum 5, maximum 50 based on goals
  const goalRatio = Math.min(1, Math.max(0, p1Score / (targetGoals || 5)));
  const goalPoints = Math.round(goalRatio * 35);
  const winBonus = isWin ? 15 : 5;
  const rawCoins = goalPoints + winBonus;
  const coinsAwarded = Math.min(50, Math.max(5, rawCoins));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-lg flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 20 }}
          className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl border-2 text-white flex flex-col items-center text-center relative overflow-hidden ${
            isWin
              ? 'bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950 border-amber-400/80 shadow-[0_0_50px_rgba(251,191,36,0.3)]'
              : 'bg-gradient-to-b from-slate-900 via-rose-950 to-slate-950 border-rose-500/80 shadow-[0_0_50px_rgba(244,63,94,0.3)]'
          }`}
        >
          {/* Ambient Background Particle Glow */}
          <div
            className={`absolute -top-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
              isWin ? 'bg-amber-500/30' : 'bg-rose-500/30'
            }`}
          />

          {/* Main Result Icon Badge */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className={`w-20 h-20 rounded-3xl border-2 flex items-center justify-center shadow-2xl mb-3 relative ${
              isWin
                ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-amber-500/40'
                : 'bg-rose-500/20 border-rose-400 text-rose-300 shadow-rose-500/40'
            }`}
          >
            {isWin ? (
              <>
                <Trophy size={42} className="animate-bounce text-amber-300" />
                <Sparkles size={18} className="absolute -top-2 -right-2 text-amber-200 animate-spin" />
              </>
            ) : (
              <Skull size={42} className="text-rose-400" />
            )}
          </motion.div>

          {/* Title */}
          <h2
            className={`text-3xl font-black uppercase tracking-tight mb-1 drop-shadow-md ${
              isWin ? 'text-amber-300' : 'text-rose-400'
            }`}
          >
            {isWin ? 'VICTORY!' : 'DEFEAT'}
          </h2>

          <p className="text-xs font-semibold text-slate-400 mb-4">
            {isWin
              ? gameMode === 'twoplayer'
                ? 'Player 1 Dominates the Court!'
                : 'You crushed the match!'
              : 'Better luck next match! Keep practicing.'}
          </p>

          {/* Score Box */}
          <div className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl p-3 flex items-center justify-around mb-4 shadow-inner">
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider">
                {gameMode === 'twoplayer' ? 'Player 1' : 'You'}
              </span>
              <span className="text-3xl font-mono font-black text-white">{p1Score}</span>
            </div>

            <div className="flex flex-col items-center">
              <span className="text-xs font-bold text-slate-500 uppercase">VS</span>
              <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                <Target size={10} /> {targetGoals} Goals
              </span>
            </div>

            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold text-rose-300 uppercase tracking-wider">
                {gameMode === 'twoplayer' ? 'Player 2' : 'Opponent'}
              </span>
              <span className="text-3xl font-mono font-black text-slate-300">{p2Score}</span>
            </div>
          </div>

          {/* Coin Reward Banner */}
          <div className="w-full bg-amber-950/60 border border-amber-500/50 rounded-2xl p-3 flex items-center justify-between mb-5 shadow">
            <div className="flex items-center gap-2 text-left">
              <div className="p-2 bg-amber-500/20 rounded-xl text-amber-300 border border-amber-400/40">
                <Coins size={22} className="animate-spin" />
              </div>
              <div>
                <span className="block text-xs font-black text-amber-200 uppercase tracking-wider">
                  Match Reward
                </span>
                <span className="text-[10px] text-amber-300/80 font-medium">
                  {p1Score} goals ({goalPoints}pts) + {isWin ? 'Win' : 'Loss'} bonus
                </span>
              </div>
            </div>

            <div className="flex flex-col items-end">
              <span className="text-xl font-mono font-black text-amber-300 drop-shadow">
                +{coinsAwarded}
              </span>
              <span className="text-[9px] font-bold text-amber-400/80 uppercase">COINS</span>
            </div>
          </div>

          {/* Buttons Row */}
          <div className="w-full flex gap-2.5">
            <button
              onClick={onReturnHome}
              className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow"
            >
              <Home size={15} />
              <span>Menu</span>
            </button>

            <button
              onClick={onPlayAgain}
              className={`flex-1 py-3 active:scale-95 text-slate-950 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg ${
                isWin
                  ? 'bg-amber-400 hover:bg-amber-300 border border-amber-200'
                  : 'bg-rose-500 hover:bg-rose-400 text-white border border-rose-300'
              }`}
            >
              <RotateCcw size={15} />
              <span>Play Again</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
