import React from 'react';
import { Volume2, VolumeX, Pause, Play, Sparkles, RefreshCw, Flame } from 'lucide-react';
import { PlotTwist, GameMode } from '../types';

interface HeaderBarProps {
  score1: number;
  score2: number;
  name1: string;
  name2: string;
  activeTwist: PlotTwist | null;
  twistTimeLeft: number;
  isPaused: boolean;
  onTogglePause: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onTriggerRandomTwist?: () => void;
  modeTitle?: string;
  gameMode?: GameMode;
  chaosMeter?: number;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  score1,
  score2,
  name1,
  name2,
  activeTwist,
  twistTimeLeft,
  isPaused,
  onTogglePause,
  soundEnabled,
  onToggleSound,
  onTriggerRandomTwist,
  modeTitle,
  gameMode,
  chaosMeter = 0,
}) => {
  return (
    <div className="w-full bg-slate-900/90 border-b border-slate-800/80 px-3 py-2 flex items-center justify-between text-slate-100 z-30 shrink-0 select-none shadow-md backdrop-blur-sm">
      {/* Left: Player 1 info & pause button */}
      <div className="flex items-center gap-2">
        <button
          onClick={onTogglePause}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer border border-slate-700/50 active:scale-95"
          title={isPaused ? 'Resume Game' : 'Pause Game'}
        >
          {isPaused ? <Play size={16} className="text-emerald-400" /> : <Pause size={16} />}
        </button>

        <button
          onClick={onToggleSound}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer border border-slate-700/50 active:scale-95"
          title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
        >
          {soundEnabled ? <Volume2 size={16} className="text-cyan-400" /> : <VolumeX size={16} className="text-slate-500" />}
        </button>

        <div className="hidden sm:flex flex-col">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{modeTitle || 'Match'}</span>
          <span className="text-xs font-bold text-indigo-400 truncate max-w-[80px]">{name1}</span>
        </div>
      </div>

      {/* Center Scoreboard & Chaos Meter */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1 rounded-full border border-slate-800 shadow-inner font-mono text-base font-black">
          <span className="text-cyan-400">{score1}</span>
          <span className="text-slate-600 text-xs">:</span>
          <span className="text-rose-400">{score2}</span>
        </div>

        {/* Chaos Meter (At Top of Screen Next to Score) */}
        {(gameMode === 'chaos' || chaosMeter > 0) && (
          <div className="flex flex-col gap-0.5 min-w-[90px] sm:min-w-[130px] bg-slate-950/90 p-1 px-2 rounded-xl border border-amber-500/30">
            <div className="flex items-center justify-between text-[9px] font-mono font-black tracking-wider uppercase">
              <span className={`flex items-center gap-1 ${
                chaosMeter >= 100 ? 'text-red-400 animate-bounce' : chaosMeter >= 75 ? 'text-purple-300' : chaosMeter >= 50 ? 'text-amber-300' : chaosMeter >= 25 ? 'text-yellow-300' : 'text-cyan-300'
              }`}>
                <Flame size={10} className={chaosMeter >= 100 ? 'text-red-500 animate-spin' : 'text-amber-400'} />
                <span className="hidden xs:inline">
                  {chaosMeter >= 100 ? 'MAX CHAOS!' : chaosMeter >= 75 ? 'ARENA SHIFT' : chaosMeter >= 50 ? 'FAST TWISTS' : chaosMeter >= 25 ? 'SMALL EVENTS' : 'CHAOS'}
                </span>
                <span className="xs:hidden">CHAOS</span>
              </span>
              <span className="text-amber-400 font-bold">{Math.min(100, Math.round(chaosMeter))} %</span>
            </div>
            <div className="w-full h-1.5 bg-slate-900 rounded-full border border-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  chaosMeter >= 100
                    ? 'bg-gradient-to-r from-purple-500 via-rose-500 to-amber-400 animate-pulse'
                    : chaosMeter >= 75
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500'
                    : chaosMeter >= 50
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                    : chaosMeter >= 25
                    ? 'bg-gradient-to-r from-yellow-400 to-amber-500'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-500'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, chaosMeter))}%` }}
              />
            </div>
          </div>
        )}

        {/* Active Plot Twist Pill */}
        {activeTwist ? (
          <div
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold animate-pulse shadow-sm border border-white/10"
            style={{ backgroundColor: activeTwist.color + '25', color: activeTwist.color, borderColor: activeTwist.color + '60' }}
          >
            <Sparkles size={13} className="animate-spin" />
            <span className="truncate max-w-[110px] sm:max-w-[160px]">{activeTwist.name}</span>
            {twistTimeLeft > 0 && (
              <span className="text-[10px] opacity-80 font-mono">({Math.ceil(twistTimeLeft / 1000)}s)</span>
            )}
          </div>
        ) : (
          gameMode !== 'chaos' && (
            <div className="text-[11px] text-slate-500 font-medium hidden xs:block italic">
              Normal Field
            </div>
          )
        )}
      </div>

      {/* Right: Player 2 info & Manual Twist Trigger */}
      <div className="flex items-center gap-2">
        <div className="hidden sm:flex flex-col text-right">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Rival</span>
          <span className="text-xs font-bold text-rose-400 truncate max-w-[80px]">{name2}</span>
        </div>

        {onTriggerRandomTwist && (
          <button
            onClick={onTriggerRandomTwist}
            className="p-1.5 rounded-lg bg-purple-950/80 hover:bg-purple-900/90 text-purple-300 border border-purple-700/60 transition-colors cursor-pointer active:scale-95 flex items-center gap-1 text-xs font-semibold"
            title="Force Trigger Random Plot Twist!"
          >
            <RefreshCw size={14} className="text-purple-400" />
            <span className="hidden md:inline text-[11px]">Twist!</span>
          </button>
        )}
      </div>
    </div>
  );
};
