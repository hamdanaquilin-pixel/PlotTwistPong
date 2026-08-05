import React from 'react';
import { Trophy, ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { Achievement } from '../types';

interface AchievementsModalProps {
  achievements: Achievement[];
  highScore: number;
  onBack: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  achievements,
  highScore,
  onBack,
}) => {
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="w-full h-full bg-slate-950 text-slate-100 p-4 flex flex-col overflow-y-auto select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <button
          onClick={onBack}
          className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          <Trophy size={18} className="text-amber-400" />
          <h2 className="text-base font-black text-amber-300 uppercase tracking-wide">
            Hall of Fame
          </h2>
        </div>
      </div>

      {/* High Score Banner */}
      <div className="bg-gradient-to-r from-amber-950/40 via-purple-950/40 to-slate-900 border border-amber-500/30 rounded-2xl p-4 mb-5 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-2xl shadow-inner">
            🏆
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400 block">
              Arcade High Score
            </span>
            <span className="text-2xl font-mono font-black text-slate-100">{highScore} Pts</span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
            Trophies Unlocked
          </span>
          <span className="text-lg font-bold text-amber-300">
            {unlockedCount} / {achievements.length}
          </span>
        </div>
      </div>

      {/* Achievements List */}
      <div className="flex flex-col gap-2.5">
        {achievements.map((item) => (
          <div
            key={item.id}
            className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
              item.unlocked
                ? 'bg-slate-900/90 border-amber-500/40 shadow-md'
                : 'bg-slate-950/60 border-slate-900 opacity-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-xl shrink-0">
                {item.icon}
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  {item.title}
                  {item.unlocked && <CheckCircle2 size={13} className="text-amber-400" />}
                </h4>
                <p className="text-[11px] text-slate-400">{item.description}</p>
              </div>
            </div>

            {!item.unlocked && <Lock size={16} className="text-slate-600 shrink-0" />}
          </div>
        ))}
      </div>
    </div>
  );
};
