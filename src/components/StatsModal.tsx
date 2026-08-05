import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trophy, Flame, Target, Zap, Clock, Percent, Activity } from 'lucide-react';
import { getGameStats } from '../utils/storage';
import { GameStats } from '../types';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({ isOpen, onClose }) => {
  const [stats, setStats] = useState<GameStats>(getGameStats());

  useEffect(() => {
    if (isOpen) {
      setStats(getGameStats());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const winRate =
    stats.gamesPlayed > 0
      ? Math.round((stats.wins / stats.gamesPlayed) * 100)
      : 0;

  const hours = Math.floor(stats.secondsPlayed / 3600);
  const minutes = Math.floor((stats.secondsPlayed % 3600) / 60);
  const formattedTime =
    hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m ${stats.secondsPlayed % 60}s`;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-slate-900 border border-indigo-500/30 rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl relative flex flex-col gap-5 text-center overflow-hidden"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/80 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>

          {/* Header */}
          <div className="flex flex-col items-center gap-1.5 pt-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center shadow-lg text-white">
              <Activity size={24} />
            </div>
            <h2 className="text-xl font-black text-slate-100 uppercase tracking-wider">
              📊 Player Statistics
            </h2>
            <p className="text-xs text-slate-400">Your total career progress & match records</p>
          </div>

          {/* Grid Stats */}
          <div className="grid grid-cols-2 gap-3 text-left">
            {/* Games Played */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center gap-2 text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                <Trophy size={14} className="text-amber-400" />
                <span>Games Played</span>
              </div>
              <span className="text-2xl font-black text-slate-100 mt-1">
                {stats.gamesPlayed.toLocaleString()}
              </span>
            </div>

            {/* Wins */}
            <div className="bg-slate-950/80 border border-emerald-500/30 rounded-2xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center gap-2 text-emerald-400 text-[11px] font-bold uppercase tracking-wider">
                <Trophy size={14} className="text-emerald-400" />
                <span>Wins</span>
              </div>
              <span className="text-2xl font-black text-emerald-300 mt-1">
                {stats.wins.toLocaleString()}
              </span>
            </div>

            {/* Win Rate */}
            <div className="bg-slate-950/80 border border-cyan-500/30 rounded-2xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center gap-2 text-cyan-400 text-[11px] font-bold uppercase tracking-wider">
                <Percent size={14} className="text-cyan-400" />
                <span>Win Rate</span>
              </div>
              <span className="text-2xl font-black text-cyan-300 mt-1">{winRate}%</span>
            </div>

            {/* Time Played */}
            <div className="bg-slate-950/80 border border-purple-500/30 rounded-2xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center gap-2 text-purple-400 text-[11px] font-bold uppercase tracking-wider">
                <Clock size={14} className="text-purple-400" />
                <span>Hours Played</span>
              </div>
              <span className="text-2xl font-black text-purple-300 mt-1">
                {formattedTime}
              </span>
            </div>

            {/* Chaos Events Survived */}
            <div className="bg-slate-950/80 border border-red-500/30 rounded-2xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center gap-2 text-red-400 text-[11px] font-bold uppercase tracking-wider">
                <Flame size={14} className="text-red-400" />
                <span>Chaos Survived</span>
              </div>
              <span className="text-2xl font-black text-red-300 mt-1">
                {stats.chaosEventsSurvived.toLocaleString()}
              </span>
            </div>

            {/* Goals Scored */}
            <div className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center gap-2 text-amber-400 text-[11px] font-bold uppercase tracking-wider">
                <Target size={14} className="text-amber-400" />
                <span>Goals Scored</span>
              </div>
              <span className="text-2xl font-black text-amber-300 mt-1">
                {stats.goalsScored.toLocaleString()}
              </span>
            </div>

            {/* Balls Hit */}
            <div className="col-span-2 bg-slate-950/80 border border-indigo-500/30 rounded-2xl p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-indigo-300 text-xs font-bold uppercase tracking-wider">
                <Zap size={16} className="text-indigo-400" />
                <span>Balls Hit (Paddles Relayed)</span>
              </div>
              <span className="text-2xl font-black text-indigo-200">
                {stats.ballsHit.toLocaleString()}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
