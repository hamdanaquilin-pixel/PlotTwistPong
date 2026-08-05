import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Flame,
  Wind,
  Zap,
  Crosshair,
  Radio,
  Skull,
  Layers,
  RotateCcw,
  Check,
  Sparkles,
  Sliders,
} from 'lucide-react';
import { CustomChaosConfig, DEFAULT_CUSTOM_CHAOS } from '../types';

interface CustomChaosModalProps {
  isOpen: boolean;
  onClose: () => void;
  customChaos: CustomChaosConfig;
  onSaveChaos: (newConfig: CustomChaosConfig) => void;
}

export const CustomChaosModal: React.FC<CustomChaosModalProps> = ({
  isOpen,
  onClose,
  customChaos,
  onSaveChaos,
}) => {
  const [config, setConfig] = React.useState<CustomChaosConfig>(
    customChaos || DEFAULT_CUSTOM_CHAOS
  );

  React.useEffect(() => {
    if (customChaos) {
      setConfig(customChaos);
    }
  }, [customChaos]);

  if (!isOpen) return null;

  const handleSliderChange = (key: keyof CustomChaosConfig, value: number) => {
    setConfig((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleReset = () => {
    setConfig(DEFAULT_CUSTOM_CHAOS);
  };

  const handleSave = () => {
    onSaveChaos(config);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 15 }}
          className="relative w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-amber-500/50 rounded-3xl shadow-2xl p-4 sm:p-5 flex flex-col max-h-[90vh] overflow-hidden text-slate-100"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center text-slate-950 font-black shadow-lg">
                <Flame size={20} className="animate-pulse" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-red-300 to-purple-400">
                  CHAOS PARAMETERS
                </h2>
                <p className="text-[11px] text-slate-400">
                  Tune custom physics, powerup drop rates & limits
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Sliders Container */}
          <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4 py-1 custom-scrollbar">
            {/* 1. Gravity Strength */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-3 flex flex-col gap-1.5 shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Sparkles size={16} className="text-amber-400" />
                  <span className="text-xs font-black text-amber-200 uppercase tracking-wide">
                    Gravity Strength
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-amber-300 bg-amber-950/80 border border-amber-500/40 px-2 py-0.5 rounded-lg">
                  {config.gravity}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="200"
                step="5"
                value={config.gravity}
                onChange={(e) => handleSliderChange('gravity', Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-950 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>0% (Zero-G)</span>
                <span>100% (Standard)</span>
                <span>200% (Heavy Pull)</span>
              </div>
            </div>

            {/* 2. Wind Force */}
            <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-3 flex flex-col gap-1.5 shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Wind size={16} className="text-cyan-400" />
                  <span className="text-xs font-black text-cyan-200 uppercase tracking-wide">
                    Wind Force
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-950/80 border border-cyan-500/40 px-2 py-0.5 rounded-lg">
                  {config.wind > 0 ? `+${config.wind}% Right` : config.wind < 0 ? `${config.wind}% Left` : '0% Off'}
                </span>
              </div>
              <input
                type="range"
                min="-100"
                max="100"
                step="5"
                value={config.wind}
                onChange={(e) => handleSliderChange('wind', Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-950 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>-100% (Left Gale)</span>
                <span>0% (Calm)</span>
                <span>+100% (Right Gale)</span>
              </div>
            </div>

            {/* 3. Chaos Meter Speed % */}
            <div className="bg-slate-900/90 border border-purple-500/30 rounded-2xl p-3 flex flex-col gap-1.5 shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Zap size={16} className="text-purple-400" />
                  <span className="text-xs font-black text-purple-200 uppercase tracking-wide">
                    Chaos Meter Speed %
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-purple-300 bg-purple-950/80 border border-purple-500/40 px-2 py-0.5 rounded-lg">
                  {config.chaosSpeed}%
                </span>
              </div>
              <input
                type="range"
                min="25"
                max="300"
                step="5"
                value={config.chaosSpeed}
                onChange={(e) => handleSliderChange('chaosSpeed', Number(e.target.value))}
                className="w-full accent-purple-400 cursor-pointer h-1.5 bg-slate-950 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>25% (Relaxed)</span>
                <span>100% (Normal)</span>
                <span>300% (Hyper Overload)</span>
              </div>
            </div>

            {/* 4. Laser % */}
            <div className="bg-slate-900/90 border border-rose-500/30 rounded-2xl p-3 flex flex-col gap-1.5 shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Crosshair size={16} className="text-rose-400" />
                  <span className="text-xs font-black text-rose-200 uppercase tracking-wide">
                    Laser Frequency %
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-rose-300 bg-rose-950/80 border border-rose-500/40 px-2 py-0.5 rounded-lg">
                  {config.laserChance}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={config.laserChance}
                onChange={(e) => handleSliderChange('laserChance', Number(e.target.value))}
                className="w-full accent-rose-400 cursor-pointer h-1.5 bg-slate-950 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>0% (Disabled)</span>
                <span>50% (Standard)</span>
                <span>100% (Laser Barrage)</span>
              </div>
            </div>

            {/* 5. Portal % */}
            <div className="bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-3 flex flex-col gap-1.5 shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Radio size={16} className="text-indigo-400" />
                  <span className="text-xs font-black text-indigo-200 uppercase tracking-wide">
                    Portal Spawn %
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-indigo-300 bg-indigo-950/80 border border-indigo-500/40 px-2 py-0.5 rounded-lg">
                  {config.portalChance}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={config.portalChance}
                onChange={(e) => handleSliderChange('portalChance', Number(e.target.value))}
                className="w-full accent-indigo-400 cursor-pointer h-1.5 bg-slate-950 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>0% (Disabled)</span>
                <span>50% (Standard)</span>
                <span>100% (Wormhole Mayhem)</span>
              </div>
            </div>

            {/* 6. Boss Chance % */}
            <div className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-3 flex flex-col gap-1.5 shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Skull size={16} className="text-emerald-400" />
                  <span className="text-xs font-black text-emerald-200 uppercase tracking-wide">
                    Boss Chance %
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-500/40 px-2 py-0.5 rounded-lg">
                  {config.bossChance}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={config.bossChance}
                onChange={(e) => handleSliderChange('bossChance', Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer h-1.5 bg-slate-950 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>0% (Disabled)</span>
                <span>30% (Standard)</span>
                <span>100% (Boss Rush)</span>
              </div>
            </div>

            {/* 7. Maximum Multiballs */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-3 flex flex-col gap-1.5 shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Layers size={16} className="text-amber-400" />
                  <span className="text-xs font-black text-amber-200 uppercase tracking-wide">
                    Maximum Balls
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-amber-300 bg-amber-950/80 border border-amber-500/40 px-2 py-0.5 rounded-lg">
                  {config.maxBalls} Balls
                </span>
              </div>
              <input
                type="range"
                min="2"
                max="10"
                step="1"
                value={config.maxBalls}
                onChange={(e) => handleSliderChange('maxBalls', Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-950 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>2 Balls</span>
                <span>4 (Standard)</span>
                <span>10 Balls (Blizzard)</span>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between gap-2 border-t border-slate-800 pt-3 mt-2">
            <button
              onClick={handleReset}
              className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
            >
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>

            <button
              onClick={handleSave}
              className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-amber-500 via-red-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-slate-950 font-black text-xs transition-all cursor-pointer shadow-lg flex items-center gap-1.5 active:scale-95"
            >
              <Check size={16} className="stroke-[3]" />
              <span>Apply Chaos Tuning</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
