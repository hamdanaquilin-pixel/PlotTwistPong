import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Play, Award, ArrowRight } from 'lucide-react';
import { StoryChapter, PlotTwist } from '../types';

interface StoryDialogModalProps {
  chapter: StoryChapter;
  type: 'intro' | 'win';
  onContinue: () => void;
}

export const StoryDialogModal: React.FC<StoryDialogModalProps> = ({
  chapter,
  type,
  onContinue,
}) => {
  const dialogs = type === 'intro' ? chapter.introDialog : chapter.winDialog;
  const [stepIndex, setStepIndex] = useState(0);

  const currentDialog = dialogs[stepIndex] || dialogs[0];

  const handleNext = () => {
    if (stepIndex < dialogs.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      onContinue();
    }
  };

  return (
    <div className="absolute inset-0 z-40 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="w-full max-w-md bg-slate-900 border-2 border-indigo-500/50 rounded-2xl p-5 shadow-2xl text-slate-100 flex flex-col gap-4 relative overflow-hidden"
      >
        {/* Glow accent */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="text-amber-400" size={18} />
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              {chapter.title}
            </span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
            {stepIndex + 1} / {dialogs.length}
          </span>
        </div>

        {/* Character Avatar & Speech Bubble */}
        <div className="flex gap-3 items-start my-2">
          {/* Avatar Icon */}
          <div className="w-14 h-14 shrink-0 rounded-2xl bg-gradient-to-tr from-indigo-950 to-purple-900 border border-indigo-400/30 flex items-center justify-center text-3xl shadow-lg">
            {currentDialog.avatar}
          </div>

          {/* Dialog Bubble */}
          <div className="flex-1 bg-slate-800/90 border border-slate-700/80 rounded-2xl p-3.5 relative text-xs sm:text-sm text-slate-200 leading-relaxed shadow-inner">
            <span className="block font-bold text-indigo-300 text-[11px] mb-1 uppercase tracking-wide">
              {currentDialog.speaker}
            </span>
            <p>{currentDialog.text}</p>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleNext}
          className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
        >
          <span>{stepIndex < dialogs.length - 1 ? 'Next Dialog' : type === 'intro' ? 'Start Match!' : 'Continue'}</span>
          <ArrowRight size={16} />
        </button>
      </motion.div>
    </div>
  );
};

interface TwistBannerOverlayProps {
  twist: PlotTwist;
  pauseSecondsLeft: number;
  onDismiss: () => void;
}

export const TwistBannerOverlay: React.FC<TwistBannerOverlayProps> = ({
  twist,
}) => {
  return (
    <div className="absolute top-14 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.9 }}
        transition={{ duration: 0.3 }}
        className="px-6 py-3 rounded-2xl bg-slate-950/75 backdrop-blur-md border-2 shadow-2xl flex items-center gap-3 text-white"
        style={{
          borderColor: twist.color,
          boxShadow: `0 0 30px ${twist.color}60`,
        }}
      >
        <div className="p-2 rounded-xl bg-white/10 flex items-center justify-center text-amber-400">
          <Sparkles size={20} className="animate-spin" />
        </div>
        <div className="flex flex-col text-left">
          <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 drop-shadow">
            PLOT TWIST
          </span>
          <span className="text-base font-black tracking-tight" style={{ color: twist.color }}>
            {twist.name}
          </span>
        </div>
      </motion.div>
    </div>
  );
};
