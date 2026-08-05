import React from 'react';
import { ArrowLeft, Sparkles, Check, ToggleLeft, ToggleRight } from 'lucide-react';
import { PLOT_TWISTS } from '../utils/twists';
import { PlotTwistId, GameSettings } from '../types';

interface TwistLabProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onBack: () => void;
  onTestTwist: (twistId: PlotTwistId) => void;
}

export const TwistLab: React.FC<TwistLabProps> = ({
  settings,
  onUpdateSettings,
  onBack,
  onTestTwist,
}) => {
  const toggleTwist = (id: PlotTwistId) => {
    const current = settings.twistsEnabled[id] !== false;
    const updated = {
      ...settings,
      twistsEnabled: {
        ...settings.twistsEnabled,
        [id]: !current,
      },
    };
    onUpdateSettings(updated);
  };

  const twistList = Object.values(PLOT_TWISTS);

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
          <Sparkles size={18} className="text-purple-400" />
          <h2 className="text-base font-black text-purple-300 uppercase tracking-wide">
            Plot Twist Laboratory
          </h2>
        </div>
      </div>

      <p className="text-xs text-slate-400 mb-4 text-center">
        Customize which unexpected plot twists can trigger during Arcade match play, or test one directly in real time!
      </p>

      {/* Twist Frequency Slider */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 mb-5 shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-200">Twist Spawning Interval:</span>
          <span className="text-xs font-mono font-bold text-purple-400">
            Every {settings.twistFrequencySeconds}s
          </span>
        </div>
        <input
          type="range"
          min={6}
          max={30}
          step={2}
          value={settings.twistFrequencySeconds}
          onChange={(e) =>
            onUpdateSettings({ ...settings, twistFrequencySeconds: parseInt(e.target.value, 10) })
          }
          className="w-full accent-purple-500 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-500 mt-1">
          <span>Hyper Chaotic (6s)</span>
          <span>Standard (12s)</span>
          <span>Rare (30s)</span>
        </div>
      </div>

      {/* Grid of Twists */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        {twistList.map((twist) => {
          const isEnabled = settings.twistsEnabled[twist.id] !== false;
          return (
            <div
              key={twist.id}
              className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between ${
                isEnabled
                  ? 'bg-slate-900/90 border-slate-700/80 shadow-md'
                  : 'bg-slate-950/60 border-slate-900 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: twist.color }}
                    />
                    <h4 className="text-xs font-bold text-slate-100">{twist.name}</h4>
                  </div>
                  <span className="text-[10px] text-slate-400 italic font-medium block mt-0.5">
                    "{twist.tagline}"
                  </span>
                </div>

                <button
                  onClick={() => toggleTwist(twist.id)}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title={isEnabled ? 'Disable Twist' : 'Enable Twist'}
                >
                  {isEnabled ? (
                    <ToggleRight size={26} className="text-purple-400" />
                  ) : (
                    <ToggleLeft size={26} className="text-slate-600" />
                  )}
                </button>
              </div>

              <p className="text-[11px] text-slate-300 mb-3 leading-relaxed">{twist.description}</p>

              <button
                onClick={() => onTestTwist(twist.id)}
                className="w-full py-1.5 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-700/50 text-purple-200 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
              >
                <Sparkles size={13} className="text-purple-400" />
                <span>Test in Match Now</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
