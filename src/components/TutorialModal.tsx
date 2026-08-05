import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smartphone, Monitor, Sparkles, X, Play, Zap, Shield, HelpCircle, Gamepad2 } from 'lucide-react';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartPractice: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  isOpen,
  onClose,
  onStartPractice,
}) => {
  if (!isOpen) return null;

  // Auto-detect mobile environment
  const isMobileDevice =
    typeof window !== 'undefined' &&
    (window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth < 768 ||
      navigator.maxTouchPoints > 0);

  const [activeTab, setActiveTab] = useState<'mobile' | 'desktop'>(
    isMobileDevice ? 'mobile' : 'desktop'
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 15 }}
          className="w-full max-w-lg bg-slate-900 border border-indigo-500/30 rounded-3xl p-5 text-white shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative"
        >
          {/* Top Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-indigo-500/20 rounded-2xl text-indigo-300 border border-indigo-500/30">
                <HelpCircle size={22} />
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
                  <span>How to Play</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
                    Tutorial
                  </span>
                </h2>
                <p className="text-[11px] text-slate-400 font-medium">
                  Master paddle controls & plot twists!
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full cursor-pointer transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Controls Device Selector Tabs */}
          <div className="flex rounded-2xl bg-slate-950 p-1 border border-slate-800 mb-4">
            <button
              onClick={() => setActiveTab('desktop')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'desktop'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Monitor size={15} />
              <span>Desktop Controls</span>
            </button>

            <button
              onClick={() => setActiveTab('mobile')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'mobile'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone size={15} />
              <span>Mobile Controls</span>
            </button>
          </div>

          {/* Tutorial Body */}
          <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4">
            {activeTab === 'desktop' ? (
              <div className="flex flex-col gap-3">
                {/* Keyboard Controls */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
                  <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Gamepad2 size={15} />
                    <span>Keyboard Movement</span>
                  </h3>

                  {/* Movement Controls */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-slate-300 font-medium">Player 1 (Left)</span>
                      <div className="flex gap-1">
                        <kbd className="px-2 py-1 bg-slate-800 border border-slate-700 rounded font-mono font-bold text-indigo-300">
                          W
                        </kbd>
                        <kbd className="px-2 py-1 bg-slate-800 border border-slate-700 rounded font-mono font-bold text-indigo-300">
                          S
                        </kbd>
                      </div>
                    </div>

                    <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-slate-300 font-medium">Player 2 (Right)</span>
                      <div className="flex gap-1">
                        <kbd className="px-2 py-1 bg-slate-800 border border-slate-700 rounded font-mono font-bold text-indigo-300">
                          ↑
                        </kbd>
                        <kbd className="px-2 py-1 bg-slate-800 border border-slate-700 rounded font-mono font-bold text-indigo-300">
                          ↓
                        </kbd>
                      </div>
                    </div>
                  </div>

                  {/* Laser Cannon Controls */}
                  <div className="bg-slate-900 p-3 rounded-xl border border-rose-500/30 flex flex-col gap-2 mt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                        <Zap size={14} className="text-rose-400" />
                        Laser Cannon Controls (Duel Mode)
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center justify-between bg-slate-950 p-2 rounded-lg border border-slate-800">
                        <span className="text-slate-400 text-[11px]">P1 (Left):</span>
                        <kbd className="px-2 py-0.5 bg-rose-950/80 border border-rose-500/50 text-rose-300 rounded font-mono font-bold text-[11px]">
                          LEFT SHIFT / SPACE
                        </kbd>
                      </div>

                      <div className="flex items-center justify-between bg-slate-950 p-2 rounded-lg border border-slate-800">
                        <span className="text-slate-400 text-[11px]">P2 (Right):</span>
                        <kbd className="px-2 py-0.5 bg-rose-950/80 border border-rose-500/50 text-rose-300 rounded font-mono font-bold text-[11px]">
                          RIGHT SHIFT / ENTER
                        </kbd>
                      </div>
                    </div>

                    <p className="text-[10px] text-slate-400">
                      (Single player mode can also use <kbd className="px-1 py-0.5 bg-slate-800 rounded font-mono text-indigo-300">SPACE</kbd> or <kbd className="px-1 py-0.5 bg-slate-800 rounded font-mono text-indigo-300">F</kbd> key)
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {/* Mobile Controls */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
                  <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Smartphone size={15} />
                    <span>Touch Screen Gestures</span>
                  </h3>

                  <div className="flex flex-col gap-2 text-xs">
                    <div className="flex items-center gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300 shrink-0 font-bold">
                        👆
                      </div>
                      <div>
                        <span className="font-bold text-white block">Touch & Drag Paddle</span>
                        <span className="text-[11px] text-slate-400">
                          Touch anywhere on your side of the screen and drag up or down to move your paddle instantly.
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800">
                      <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-300 shrink-0 font-bold">
                        🔥
                      </div>
                      <div>
                        <span className="font-bold text-white block">On-Screen Action Buttons</span>
                        <span className="text-[11px] text-slate-400">
                          When Laser Twist is active, tap the dedicated translucent <strong className="text-rose-400">FIRE</strong> button in the bottom-right corner of the screen to blast lasers and stun your opponent!
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Plot Twists Feature Explanation */}
            <div className="bg-gradient-to-r from-purple-950/60 to-indigo-950/60 border border-purple-500/40 rounded-2xl p-3.5 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <Sparkles size={16} className="text-amber-400 animate-spin" />
                <span>What are Plot Twists?</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                During matches, random dynamic twists activate every few seconds! Watch out for Multi-Balls, Wormhole Portals, Phantom Ghost Balls, and Arena Quakes that change game physics in real-time.
              </p>
            </div>
          </div>

          {/* Action Footer */}
          <div className="mt-4 pt-3 border-t border-slate-800 flex gap-2">
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 cursor-pointer transition-all"
            >
              Close
            </button>

            <button
              onClick={() => {
                onClose();
                onStartPractice();
              }}
              className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 active:scale-98 text-white font-black text-xs rounded-xl shadow-lg border border-indigo-400/30 flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Play size={15} />
              <span>Start Practice Match</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
