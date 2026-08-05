import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, Calendar, Coins, Check, Sparkles, X, Clock, Award, Star } from 'lucide-react';
import { GameSettings } from '../types';
import { t } from '../utils/i18n';
import { getSkinById } from '../utils/skins';

interface DailyRewardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
}

export interface RewardDay {
  day: number;
  coins: number;
  skinReward?: string;
  isSpecial?: boolean;
}

const BASE_REWARDS: RewardDay[] = [
  { day: 1, coins: 50 },
  { day: 2, coins: 100 },
  { day: 3, coins: 200 },
  { day: 4, coins: 350 },
  { day: 5, coins: 500 },
  { day: 6, coins: 750 },
  { day: 7, coins: 1000, skinReward: 'quantum_void', isSpecial: true },
  
  { day: 8, coins: 1200 },
  { day: 9, coins: 1500 },
  { day: 10, coins: 1800 },
  { day: 11, coins: 2200 },
  { day: 12, coins: 2600 },
  { day: 13, coins: 3000 },
  { day: 14, coins: 5000, skinReward: 'dragon_breath', isSpecial: true },
  
  { day: 15, coins: 5500 },
  { day: 16, coins: 6000 },
  { day: 17, coins: 6500 },
  { day: 18, coins: 7500 },
  { day: 19, coins: 8500 },
  { day: 20, coins: 10000 },
  { day: 21, coins: 15000, skinReward: 'celestial_aegis', isSpecial: true },
];

export function getTodayDateString(): string {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

export function isDailyRewardAvailable(settings: GameSettings): boolean {
  const today = getTodayDateString();
  return settings.lastDailyClaimDate !== today;
}

export const DailyRewardsModal: React.FC<DailyRewardsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  const [claimedAnimation, setClaimedAnimation] = useState(false);
  const [justClaimedReward, setJustClaimedReward] = useState<RewardDay | null>(null);

  if (!isOpen) return null;

  const currentLang = settings.language || 'en';
  const today = getTodayDateString();
  const isAvailable = isDailyRewardAvailable(settings);
  const activeStreak = settings.dailyStreak || 0;

  let effectiveStreak = activeStreak;
  if (!isAvailable && activeStreak > 0) {
     effectiveStreak = activeStreak - 1;
  }
  
  const currentRun = Math.floor(effectiveStreak / 21);
  const currentLocalStreak = effectiveStreak % 21;
  
  let targetDay = currentLocalStreak + 1;
  let displayLength = 7;
  if (currentLocalStreak >= 14) displayLength = 21;
  else if (currentLocalStreak >= 7) displayLength = 14;

  const multiplier = currentRun + 1;

  const generatedRewards = BASE_REWARDS.slice(0, displayLength).map(r => ({
    ...r,
    coins: r.coins * multiplier
  }));

  const handleClaimReward = () => {
    if (!isAvailable) return;

    const reward = generatedRewards[targetDay - 1];
    const currentCoins = settings.coins ?? 100;
    const newCoins = currentCoins + reward.coins;

    const ownedSkins = settings.ownedSkinIds ?? ['classic_cyan'];
    let newOwned = [...ownedSkins];
    let newEquipped = settings.equippedSkinId;

    if (reward.skinReward && !newOwned.includes(reward.skinReward)) {
      newOwned.push(reward.skinReward);
      newEquipped = reward.skinReward;
    }

    const newStreak = activeStreak + 1;

    onUpdateSettings({
      ...settings,
      coins: newCoins,
      ownedSkinIds: newOwned,
      equippedSkinId: newEquipped,
      lastDailyClaimDate: today,
      dailyStreak: newStreak,
    });
    
    setJustClaimedReward(reward);
    setClaimedAnimation(true);
    setTimeout(() => setClaimedAnimation(false), 3000);
  };
  
  const titleText = displayLength === 7 ? "7-Day" : displayLength === 14 ? "14-Day" : "21-Day Epic";
  const subtitleText = currentRun > 0 ? `Bonus Run x${multiplier}! Rewards Multiplied!` : "Log in daily for bigger coin bonuses!";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 15 }}
          className="w-full max-w-2xl bg-slate-900 border border-amber-500/30 rounded-3xl p-5 text-white shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative"
        >
          {/* Confetti Flash overlay when claimed */}
          {claimedAnimation && justClaimedReward && (
            <div className="absolute inset-0 pointer-events-none z-50 flex items-center justify-center bg-amber-500/10 backdrop-blur-xs">
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1.2, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="bg-amber-950/90 border-2 border-amber-400 p-6 rounded-3xl flex flex-col items-center text-center shadow-2xl"
              >
                <Sparkles size={48} className="text-amber-400 animate-bounce mb-2" />
                <h3 className="text-2xl font-black text-amber-300">REWARD CLAIMED!</h3>
                <p className="text-sm text-slate-200 mt-1 font-bold">
                  +{justClaimedReward.coins} Coins added to balance!
                </p>
                {justClaimedReward.skinReward && (
                  <span className="mt-2 text-xs text-indigo-300 font-bold bg-indigo-950 px-3 py-1 rounded-full border border-indigo-400">
                    👑 Unlocked Exclusive {getSkinById(justClaimedReward.skinReward).name} Skin!
                  </span>
                )}
              </motion.div>
            </div>
          )}

          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-gradient-to-br from-amber-500/30 to-orange-500/30 rounded-2xl text-amber-300 border border-amber-500/40">
                <Gift size={22} />
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight">{t('dailyRewards', currentLang)}</h2>
                <p className="text-[11px] text-slate-400 font-medium">
                  {titleText} Rewards Streak • {subtitleText}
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

          {/* Calendar Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-7 gap-2 mb-5 overflow-y-auto pr-1 pb-1" style={{ maxHeight: '60vh' }}>
            {generatedRewards.map((r) => {
              const isPast = r.day < targetDay || (!isAvailable && r.day <= targetDay);
              const isCurrent = r.day === targetDay && isAvailable;
              
              const isGrandSpecial = r.day % 7 === 0;

              return (
                <div
                  key={r.day}
                  className={`rounded-2xl p-2 border flex flex-col justify-between items-center text-center relative overflow-hidden transition-all ${
                    isGrandSpecial
                      ? 'col-span-3 sm:col-span-3 bg-gradient-to-br from-indigo-950/90 via-slate-900 to-amber-950/80 border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.25)] h-28'
                      : isCurrent
                      ? 'bg-amber-950/80 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)] animate-pulse h-28'
                      : isPast
                      ? 'bg-slate-950/90 border-slate-800 opacity-60 h-28'
                      : 'bg-slate-950/70 border-slate-800/80 h-28'
                  }`}
                >
                  {/* Day Badge */}
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">
                    {t('day', currentLang)} {r.day}
                  </span>

                  {/* Icon & Coin Amount */}
                  <div className="flex flex-col items-center my-auto w-full">
                    {isGrandSpecial ? (
                      <div className="flex items-center gap-1 text-amber-300 font-black text-sm">
                        <Star size={16} className="fill-amber-400 text-amber-400" />
                        <span>+{r.coins}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-amber-300 font-bold text-xs">
                        <Coins size={14} className="text-amber-400" />
                        <span>+{r.coins}</span>
                      </div>
                    )}

                    {r.skinReward && (
                      <span className="text-[8px] font-bold text-indigo-300 bg-indigo-950/80 border border-indigo-500/40 px-1 py-0.5 rounded-full mt-1 truncate max-w-full">
                        + {getSkinById(r.skinReward).name}
                      </span>
                    )}
                  </div>

                  {/* Status Indicator */}
                  <div className="w-full mt-auto pt-1">
                    {isPast ? (
                      <div className="flex items-center justify-center gap-1 text-[9px] font-bold text-emerald-400 bg-emerald-950/60 py-1 rounded-xl border border-emerald-500/30">
                        <Check size={10} />
                        <span>{t('claimed', currentLang)}</span>
                      </div>
                    ) : isCurrent ? (
                      <div className="text-[9px] font-black text-slate-950 bg-amber-400 py-1 rounded-xl uppercase tracking-wider shadow">
                        Ready!
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-1 text-[9px] text-slate-500 py-1">
                        <Clock size={10} />
                        <span>Locked</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Claim Button */}
          <div className="w-full shrink-0">
            {isAvailable ? (
              <button
                onClick={handleClaimReward}
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 active:scale-98 text-slate-950 font-black text-sm rounded-2xl shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 border border-amber-300"
              >
                <Gift size={18} className="fill-current text-slate-950" />
                <span>
                  {t('claim', currentLang)} (Day {targetDay})
                </span>
              </button>
            ) : (
              <div className="w-full py-3 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-center gap-2 text-xs font-semibold text-slate-400 text-center">
                <Check size={16} className="text-emerald-400" />
                <span>{t('comeBackTomorrow', currentLang)}</span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
