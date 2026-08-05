import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, X, Check, Activity, Target, Zap, ShieldAlert, Cpu } from 'lucide-react';
import { GameSettings, AIDifficulty } from '../types';

interface AITuneModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
}

export const AITuneModal: React.FC<AITuneModalProps> = ({ isOpen, onClose, settings, onUpdateSettings }) => {
  if (!isOpen) return null;

  const difficulties: { id: AIDifficulty; name: string; desc: string; icon: React.ReactNode; color: string }[] = [
    { id: 'super_easy', name: 'Super Easy', desc: 'AI moves very slowly and late.', icon: <Activity size={16} />, color: 'text-emerald-400' },
    { id: 'easy', name: 'Easy', desc: 'AI takes it easy, frequent mistakes.', icon: <Target size={16} />, color: 'text-green-400' },
    { id: 'medium', name: 'Medium', desc: 'Regular AI Pong, balanced gameplay.', icon: <Cpu size={16} />, color: 'text-amber-400' },
    { id: 'hard', name: 'Hard', desc: 'Fast reactions, rarely misses.', icon: <Zap size={16} />, color: 'text-orange-400' },
    { id: 'impossible', name: 'Impossible', desc: 'Never misses. Well, maybe a tiny chance...', icon: <ShieldAlert size={16} />, color: 'text-red-400' },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 15 }}
          className="w-full max-w-sm bg-slate-900 border border-indigo-500/30 rounded-3xl p-5 text-white shadow-2xl relative"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-indigo-500/20 rounded-xl text-indigo-400">
                <Bot size={20} />
              </div>
              <div>
                <h2 className="text-base font-black tracking-tight">Tune AI</h2>
                <p className="text-[10px] text-slate-400 font-medium">Select bot intensity</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-full transition-colors bg-slate-800">
              <X size={18} />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {difficulties.map((diff) => {
              const isSelected = settings.aiDifficulty === diff.id;
              return (
                <button
                  key={diff.id}
                  onClick={() => onUpdateSettings({ ...settings, aiDifficulty: diff.id })}
                  className={`w-full p-3 rounded-2xl flex items-center gap-3 text-left transition-all border ${
                    isSelected
                      ? 'bg-indigo-950/50 border-indigo-500/50 scale-[1.02] shadow-lg'
                      : 'bg-slate-950/50 border-slate-800/80 hover:bg-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className={`p-2 rounded-lg bg-slate-900 shadow-inner ${diff.color}`}>
                    {diff.icon}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-black flex items-center gap-2">
                      <span className={isSelected ? 'text-indigo-300' : 'text-slate-200'}>{diff.name}</span>
                    </div>
                    <div className="text-[10px] text-slate-400">{diff.desc}</div>
                  </div>
                  {isSelected && <Check size={18} className="text-indigo-400" />}
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
