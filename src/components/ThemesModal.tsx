import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Palette } from 'lucide-react';
import { GAME_THEMES, ThemeConfig } from '../utils/themes';
import { GameTheme, GameSettings } from '../types';

interface ThemesModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
}

export const ThemesModal: React.FC<ThemesModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const currentTheme = settings.theme || 'space';

  const handleSelectTheme = (themeId: GameTheme) => {
    onUpdateSettings({ ...settings, theme: themeId });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-slate-900 border border-purple-500/30 rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl relative flex flex-col gap-5 text-center"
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
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center shadow-lg text-white">
              <Palette size={24} />
            </div>
            <h2 className="text-xl font-black text-slate-100 uppercase tracking-wider">
              🎨 Arena Themes
            </h2>
            <p className="text-xs text-slate-400">
              Customize the pitch, background particles & atmosphere
            </p>
          </div>

          {/* Theme List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
            {Object.values(GAME_THEMES).map((theme: ThemeConfig) => {
              const isSelected = currentTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  onClick={() => handleSelectTheme(theme.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden group ${
                    isSelected
                      ? 'bg-purple-950/80 border-purple-400 shadow-lg shadow-purple-500/20'
                      : 'bg-slate-950/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <span className="text-2xl">{theme.icon}</span>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-purple-500 text-slate-950 flex items-center justify-center font-black">
                        <Check size={14} />
                      </div>
                    )}
                  </div>

                  <div>
                    <span className="text-sm font-black text-slate-100 block">
                      {theme.name}
                    </span>
                    <span className="text-[10px] text-slate-400 block line-clamp-2 mt-0.5">
                      {theme.description}
                    </span>
                  </div>

                  {/* Color Swatch Preview */}
                  <div className="flex items-center gap-1.5 mt-3 pt-2 border-t border-slate-800/80">
                    <div
                      className="w-4 h-4 rounded-full border border-white/20 shadow-sm"
                      style={{ backgroundColor: theme.bgCanvas }}
                      title="Background"
                    />
                    <div
                      className="w-4 h-4 rounded-full border border-white/20 shadow-sm"
                      style={{ backgroundColor: theme.p1Color }}
                      title="P1 Paddle"
                    />
                    <div
                      className="w-4 h-4 rounded-full border border-white/20 shadow-sm"
                      style={{ backgroundColor: theme.p2Color }}
                      title="P2 Paddle"
                    />
                    <div
                      className="w-4 h-4 rounded-full border border-white/20 shadow-sm"
                      style={{ backgroundColor: theme.netColor }}
                      title="Court Grid"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
