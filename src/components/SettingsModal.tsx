import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Globe, Cpu, Smartphone, Sliders, X, Check, Trash2, Target, MessageSquareQuote, Palette } from 'lucide-react';
import { GameSettings, AIDifficulty, Language, AnnouncerPersonality } from '../types';
import { LANGUAGES, t } from '../utils/i18n';
import { getThemeConfig } from '../utils/themes';
import { announcerManager } from '../utils/announcer';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onOpenThemes?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onOpenThemes,
}) => {
  if (!isOpen) return null;

  const currentLang = settings.language || 'en';

  const handleLangChange = (lang: Language) => {
    onUpdateSettings({ ...settings, language: lang });
  };

  const handleDifficultyChange = (diff: AIDifficulty) => {
    onUpdateSettings({ ...settings, aiDifficulty: diff });
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all game settings and progress?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 15 }}
          className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-5 text-white shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto relative"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-500/20 rounded-xl text-indigo-400 border border-indigo-500/30">
                <Sliders size={20} />
              </div>
              <h2 className="text-lg font-black tracking-tight">{t('settings', currentLang)}</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full cursor-pointer transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex flex-col gap-5">
            {/* Arena Themes Option */}
            <div className="bg-gradient-to-r from-purple-950/80 via-slate-900 to-indigo-950/80 border border-purple-500/40 rounded-2xl p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-purple-500/20 rounded-xl text-purple-300 border border-purple-500/30">
                  <Palette size={18} />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xs font-bold text-purple-200">Arena Themes</span>
                  <span className="text-[10px] text-purple-300/80">Active: {getThemeConfig(settings.theme).name}</span>
                </div>
              </div>
              <button
                onClick={() => {
                  onClose();
                  if (onOpenThemes) onOpenThemes();
                }}
                className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition-all"
              >
                Themes
              </button>
            </div>

            {/* Custom Player Name Input */}
            <div className="flex flex-col gap-1.5 bg-slate-950/80 border border-indigo-500/30 rounded-2xl p-3.5">
              <label className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-2">
                <Sliders size={14} className="text-indigo-400" />
                <span>Player Name / Alias</span>
              </label>
              <input
                type="text"
                value={settings.playerName || 'Player 1'}
                onChange={(e) => onUpdateSettings({ ...settings, playerName: e.target.value })}
                placeholder="Enter your name..."
                maxLength={20}
                className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-400 text-slate-100 px-3.5 py-2 rounded-xl text-sm font-bold focus:outline-none transition-colors"
              />
            </div>

            {/* Target Goals Limit (End Condition for AI, Friends, & Multiplayer) */}
            <div className="flex flex-col gap-2 bg-slate-950/80 border border-amber-500/30 rounded-2xl p-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
                  <Target size={15} className="text-amber-400" />
                  <span>Match Goal Limit</span>
                </div>
                <span className="text-xs font-mono font-black text-amber-400">
                  {settings.targetGoals || 5} Goals
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Number of goals required to win a match in AI, 2-Player Friends, & Multiplayer mode (Default: 5).
              </p>
              <div className="grid grid-cols-6 gap-1.5 mt-1">
                {[3, 5, 7, 10, 15, 21].map((goalCount) => {
                  const isSelected = (settings.targetGoals || 5) === goalCount;
                  return (
                    <button
                      key={goalCount}
                      onClick={() => onUpdateSettings({ ...settings, targetGoals: goalCount })}
                      className={`py-2 rounded-xl border text-xs font-mono font-black cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-md scale-105'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {goalCount}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Language Selection */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
                <Globe size={15} className="text-cyan-400" />
                <span>{t('language', currentLang)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {LANGUAGES.map((lang) => {
                  const isSelected = currentLang === lang.code;
                  return (
                    <button
                      key={lang.code}
                      onClick={() => handleLangChange(lang.code)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-md'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.name}</span>
                      </span>
                      {isSelected && <Check size={14} className="text-cyan-400" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sound Effects & Volume */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3.5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {settings.soundEnabled ? (
                    <Volume2 size={18} className="text-indigo-400" />
                  ) : (
                    <VolumeX size={18} className="text-slate-500" />
                  )}
                  <span className="text-xs font-bold text-slate-200">
                    {t('sound', currentLang)}
                  </span>
                </div>
                <button
                  onClick={() =>
                    onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
                  }
                  className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                    settings.soundEnabled ? 'bg-indigo-600' : 'bg-slate-800'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                      settings.soundEnabled ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {settings.soundEnabled && (
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-slate-400 font-semibold w-14">
                    {t('volume', currentLang)}: {Math.round((settings.soundVolume ?? 0.8) * 100)}%
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={settings.soundVolume ?? 0.8}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        soundVolume: parseFloat(e.target.value),
                      })
                    }
                    className="flex-1 accent-indigo-500 cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Random Announcer Commentary & Personality Setting */}
            <div className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-3.5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquareQuote size={18} className="text-amber-400" />
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-bold text-amber-200">Announcer Commentary</span>
                    <span className="text-[10px] text-slate-400">Audio speech & visual toast commentary</span>
                  </div>
                </div>
                <button
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      announcerEnabled: settings.announcerEnabled !== false ? false : true,
                    })
                  }
                  className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    settings.announcerEnabled !== false ? 'bg-amber-500' : 'bg-slate-800'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-slate-950 shadow-md transform transition-transform ${
                      settings.announcerEnabled !== false ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Personality Selector */}
              {settings.announcerEnabled !== false && (
                <div className="flex flex-col gap-2 pt-2 border-t border-slate-800/80">
                  <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                    Announcer Voice Personality
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      {
                        id: 'classic',
                        label: 'Classic Witty',
                        emoji: '🎙️',
                        desc: 'Playful & balanced commentary',
                      },
                      {
                        id: 'sarcastic',
                        label: 'Sarcastic',
                        emoji: '😒',
                        desc: 'Dry, unamused & snarky insults',
                      },
                      {
                        id: 'aggressive',
                        label: 'Aggressive',
                        emoji: '⚡',
                        desc: 'Intense drill sergeant energy!',
                      },
                      {
                        id: 'over_excited',
                        label: 'Over-Excited',
                        emoji: '🔥',
                        desc: 'High-octane esports caster!',
                      },
                    ].map((p) => {
                      const isSelected = (settings.announcerPersonality || 'classic') === p.id;
                      return (
                        <button
                          key={p.id}
                          onClick={() => {
                            const newPersonality = p.id as AnnouncerPersonality;
                            onUpdateSettings({
                              ...settings,
                              announcerPersonality: newPersonality,
                            });
                            announcerManager.setPersonality(newPersonality);
                            // Test sample voice quote
                            announcerManager.speak('hit', undefined, true, newPersonality);
                          }}
                          className={`p-2 rounded-xl border text-left flex flex-col transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-md scale-102'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-100 flex items-center gap-1">
                              <span>{p.emoji}</span>
                              <span>{p.label}</span>
                            </span>
                            {isSelected && <Check size={13} className="text-amber-400" />}
                          </div>
                          <span className="text-[10px] text-slate-400 mt-0.5">{p.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* AI Difficulty */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
                <Cpu size={15} className="text-purple-400" />
                <span>{t('aiDifficulty', currentLang)}</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {(['super_easy', 'easy', 'medium', 'hard', 'impossible'] as AIDifficulty[]).map((diff) => {
                  const isSel = settings.aiDifficulty === diff;
                  return (
                    <button
                      key={diff}
                      onClick={() => handleDifficultyChange(diff)}
                      className={`py-2 rounded-xl border text-[11px] font-black capitalize tracking-wide transition-all cursor-pointer ${
                        isSel
                          ? 'bg-purple-600 border-purple-400 text-white shadow-md'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {diff}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Touch & Arrow Controls */}
            <div className="bg-slate-950/80 border border-emerald-500/30 rounded-2xl p-3.5 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Smartphone size={18} className="text-emerald-400" />
                <div className="flex flex-col text-left">
                  <span className="text-xs font-bold text-emerald-200">Mobile Paddle Controls</span>
                  <span className="text-[10px] text-slate-400">On-screen Arrow Buttons & Finger Dragging</span>
                </div>
              </div>

              {/* On-screen buttons mode */}
              <div className="flex flex-col gap-1.5 pt-1">
                <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  On-Screen Arrow Buttons (▲ / ▼)
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'auto', label: 'Auto (Touch)' },
                    { id: 'always', label: 'Always Show' },
                    { id: 'off', label: 'Hidden' },
                  ].map((btnOption) => {
                    const isSel = (settings.showMobileButtons || 'auto') === btnOption.id;
                    return (
                      <button
                        key={btnOption.id}
                        onClick={() =>
                          onUpdateSettings({
                            ...settings,
                            showMobileButtons: btnOption.id as 'always' | 'auto' | 'off',
                          })
                        }
                        className={`py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                          isSel
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-md scale-102'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {btnOption.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Control Preference */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  Mobile Control Method
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'drag_and_buttons', label: 'Drag + Buttons' },
                    { id: 'buttons_only', label: 'Buttons Only' },
                    { id: 'drag_only', label: 'Drag Only' },
                  ].map((modeOption) => {
                    const isSel = (settings.mobileControlMode || 'drag_and_buttons') === modeOption.id;
                    return (
                      <button
                        key={modeOption.id}
                        onClick={() =>
                          onUpdateSettings({
                            ...settings,
                            mobileControlMode: modeOption.id as 'drag_and_buttons' | 'buttons_only' | 'drag_only',
                          })
                        }
                        className={`py-1.5 rounded-xl border text-[10px] font-bold transition-all cursor-pointer ${
                          isSel
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-md scale-102'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {modeOption.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Touch Drag Sensitivity */}
              <div className="flex flex-col gap-1 pt-1">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                  <span>Finger Drag Speed</span>
                  <span className="text-emerald-400 font-mono">{(settings.touchSensitivity || 2).toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="0.5"
                  value={settings.touchSensitivity || 2}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      touchSensitivity: parseFloat(e.target.value),
                    })
                  }
                  className="accent-emerald-400 cursor-pointer"
                />
              </div>
            </div>

            {/* External Website SDK & Mute Bridge */}
            <div className="bg-slate-950/80 border border-cyan-500/30 rounded-2xl p-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe size={18} className="text-cyan-400" />
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-bold text-cyan-200">Host Website SDK (Publishing)</span>
                    <span className="text-[10px] text-slate-400">Allows parent websites to mute/unmute via iframe</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-cyan-950 border border-cyan-500/40 text-cyan-300 text-[10px] font-mono font-bold rounded-md">
                  Active
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                When published or embedded, external websites can control audio via JS API (<code className="text-cyan-300">window.PongGameSDK.mute()</code>) or window postMessages (<code className="text-cyan-300">type: 'PONG_SDK_MUTE'</code>).
              </p>
            </div>

            {/* Mobile Frame Toggle */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone size={18} className="text-slate-400" />
                <span className="text-xs font-bold text-slate-200">
                  {t('mobileFrame', currentLang)}
                </span>
              </div>
              <button
                onClick={() =>
                  onUpdateSettings({ ...settings, showMobileFrame: !settings.showMobileFrame })
                }
                className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                  settings.showMobileFrame ? 'bg-indigo-600' : 'bg-slate-800'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                    settings.showMobileFrame ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Reset Button */}
            <div className="pt-2 border-t border-slate-800">
              <button
                onClick={handleReset}
                className="w-full py-2.5 bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/40 text-rose-300 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Trash2 size={15} />
                <span>Reset All Game Progress & Data</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
