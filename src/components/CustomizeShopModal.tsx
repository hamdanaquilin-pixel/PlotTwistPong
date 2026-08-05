import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Palette, Coins, Check, Lock, Sparkles, X, Sliders, Zap, Flame, Crown, PlayCircle } from 'lucide-react';
import { GameSettings } from '../types';
import { PADDLE_SKINS, PaddleSkin, getSkinById } from '../utils/skins';
import { t } from '../utils/i18n';

interface CustomizeShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
}

export const CustomizeShopModal: React.FC<CustomizeShopModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const currentCoins = settings.coins ?? 100;
  const ownedSkins = settings.ownedSkinIds ?? ['classic_cyan'];
  const equippedSkinId = settings.equippedSkinId ?? 'classic_cyan';
  const currentLang = settings.language || 'en';

  const [selectedSkin, setSelectedSkin] = useState<PaddleSkin>(getSkinById(equippedSkinId));
  const [activeCategory, setActiveCategory] = useState<'all' | 'basic' | 'neon' | 'elemental' | 'cosmic' | 'legend'>('all');
  const [activeTab, setActiveTab] = useState<'studio' | 'marketplace'>('studio');

  // Interactive Live Customization States
  const [glowStrength, setGlowStrength] = useState<number>(24); // 8px to 48px
  const [vfxSpeed, setVfxSpeed] = useState<number>(30); // 10% to 50%
  const [autoPlayBall, setAutoPlayBall] = useState<boolean>(true);

  // Ball physics state for interactive preview
  const ballRef = useRef<{ x: number; y: number; vx: number; vy: number }>({ x: 50, y: 30, vx: 0.38, vy: 0.28 });
  const [ballPos, setBallPos] = useState({ x: 50, y: 30 });
  const [isHitting, setIsHitting] = useState(false);
  const [showcaseScore, setShowcaseScore] = useState(0);

  // Paddle position following mouse/touch (percentage width: 0 to 100)
  const [paddleX, setPaddleX] = useState<number>(50);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!previewContainerRef.current) return;
    const rect = previewContainerRef.current.getBoundingClientRect();
    const relativeX = ((e.clientX - rect.left) / rect.width) * 100;
    setPaddleX(Math.max(12, Math.min(88, relativeX)));
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!previewContainerRef.current || e.touches.length === 0) return;
    const rect = previewContainerRef.current.getBoundingClientRect();
    const relativeX = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
    setPaddleX(Math.max(12, Math.min(88, relativeX)));
  };

  // Sync selectedSkin when equipped skin changes from settings
  useEffect(() => {
    setSelectedSkin(getSkinById(equippedSkinId));
  }, [equippedSkinId]);

  // Handle physics animation loop inside preview sandbox
  useEffect(() => {
    let animId: number;
    const updatePhysics = () => {
      let b = ballRef.current;
      const speedFactor = vfxSpeed / 20;

      b.x += b.vx * speedFactor;
      b.y += b.vy * speedFactor;

      // Wall rebounds (Left / Right)
      if (b.x < 2.5) {
        b.x = 2.5;
        b.vx = Math.abs(b.vx);
      }
      if (b.x > 97.5) {
        b.x = 97.5;
        b.vx = -Math.abs(b.vx);
      }

      // Ceiling rebound
      if (b.y < 3) {
        b.y = 3;
        b.vy = Math.abs(b.vy);
      }

      // Paddle deflection (Paddle at y = 82% height, width of paddle is approx 24% width)
      const paddleY = 82;
      const halfPaddleWidth = 12; // 24 / 2

      if (b.y >= paddleY - 5 && b.y <= paddleY + 2 && b.vy > 0) {
        if (b.x >= paddleX - halfPaddleWidth - 2 && b.x <= paddleX + halfPaddleWidth + 2) {
          b.y = paddleY - 5;
          b.vy = -Math.abs(b.vy);
          
          // Influence velocity depending on hit position relative to center
          const hitDeviation = b.x - paddleX;
          b.vx = b.vx * 0.3 + hitDeviation * 0.04;
          
          // Constrain horizontal speed
          if (Math.abs(b.vx) > 0.8) b.vx = Math.sign(b.vx) * 0.8;
          if (Math.abs(b.vx) < 0.15) b.vx = Math.sign(b.vx) * 0.15;

          setIsHitting(true);
          setShowcaseScore((prev) => prev + 1);
          setTimeout(() => setIsHitting(false), 150);
        }
      }

      // Out of bounds reset
      if (b.y > 102) {
        b.x = 25 + Math.random() * 50;
        b.y = 20;
        b.vx = (Math.random() - 0.5) * 0.4;
        b.vy = 0.35;
      }

      setBallPos({ x: b.x, y: b.y });
      animId = requestAnimationFrame(updatePhysics);
    };

    if (autoPlayBall) {
      animId = requestAnimationFrame(updatePhysics);
    }
    return () => cancelAnimationFrame(animId);
  }, [paddleX, autoPlayBall, vfxSpeed]);

  const handleBuySkin = (skin: PaddleSkin) => {
    if (currentCoins < skin.price) return;

    const newCoins = currentCoins - skin.price;
    const newOwned = [...ownedSkins, skin.id];

    onUpdateSettings({
      ...settings,
      coins: newCoins,
      ownedSkinIds: newOwned,
      equippedSkinId: skin.id, // Auto-equip after buying
    });
  };

  const handleEquipSkin = (skinId: string) => {
    onUpdateSettings({
      ...settings,
      equippedSkinId: skinId,
    });
  };

  const categories = [
    { id: 'all', name: 'All', icon: '🎨' },
    { id: 'basic', name: 'Basic', icon: '⚡' },
    { id: 'neon', name: 'Neon', icon: '🌈' },
    { id: 'elemental', name: 'Elemental', icon: '🔥' },
    { id: 'cosmic', name: 'Cosmic', icon: '🌌' },
    { id: 'legend', name: 'Legend', icon: '👑' },
  ];

  const filteredSkins = PADDLE_SKINS.filter(
    (skin) => activeCategory === 'all' || skin.category === activeCategory
  );

  const isSelectedSkinOwned = ownedSkins.includes(selectedSkin.id);
  const isSelectedSkinEquipped = equippedSkinId === selectedSkin.id;
  const canAffordSelectedSkin = currentCoins >= selectedSkin.price;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 15 }}
          className="w-full max-w-4xl bg-slate-900 border border-indigo-500/30 rounded-3xl p-5 text-white shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-gradient-to-br from-indigo-500/30 to-purple-500/30 rounded-2xl text-indigo-300 border border-indigo-500/40">
                <Palette size={22} />
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight">{t('customize', currentLang)}</h2>
                <p className="text-[11px] text-slate-400 font-medium">
                  {t('earnMore', currentLang)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Coin Counter Pill */}
              <div className="flex items-center gap-1.5 bg-amber-950/80 border border-amber-500/50 px-3 py-1.5 rounded-full shadow-inner">
                <Coins size={16} className="text-amber-400" />
                <span className="font-mono font-black text-amber-300 text-sm">
                  {currentCoins.toLocaleString()}
                </span>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full cursor-pointer transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* TOP TABS CONTROL */}
          <div className="flex border-b border-slate-800/80 mb-4 bg-slate-950/30 rounded-xl p-1 shrink-0">
            <button
              onClick={() => setActiveTab('studio')}
              className={`flex-1 py-2.5 text-xs font-black tracking-wider uppercase transition-all relative flex items-center justify-center gap-2 cursor-pointer rounded-lg ${
                activeTab === 'studio' ? 'text-indigo-300 font-extrabold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sliders size={14} />
              <span>1. Preview Studio</span>
              {activeTab === 'studio' && (
                <motion.div
                  layoutId="activeModalTabBackground"
                  className="absolute inset-0 bg-indigo-600/15 border border-indigo-500/30 rounded-lg -z-10"
                  transition={{ type: 'spring', stiffness: 380, damping: 25 }}
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`flex-1 py-2.5 text-xs font-black tracking-wider uppercase transition-all relative flex items-center justify-center gap-2 cursor-pointer rounded-lg ${
                activeTab === 'marketplace' ? 'text-indigo-300 font-extrabold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Palette size={14} />
              <span>2. Skins Marketplace</span>
              {activeTab === 'marketplace' && (
                <motion.div
                  layoutId="activeModalTabBackground"
                  className="absolute inset-0 bg-indigo-600/15 border border-indigo-500/30 rounded-lg -z-10"
                  transition={{ type: 'spring', stiffness: 380, damping: 25 }}
                />
              )}
            </button>
          </div>

          {/* Main Workspace Frame container */}
          <div className="flex-1 overflow-y-auto pr-1 pb-1 flex flex-col">
            
            <AnimatePresence mode="wait">
              {activeTab === 'studio' ? (
                /* TAB 1: PREVIEW STUDIO SCREEN */
                <motion.div
                  key="studio-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-5 flex-1"
                >
                  {/* Left block: Live sandbox interactive preview */}
                  <div className="md:col-span-7 flex flex-col gap-4">
                    <div 
                      ref={previewContainerRef}
                      onMouseMove={handleMouseMove}
                      onTouchMove={handleTouchMove}
                      className="w-full h-56 md:h-64 bg-slate-950 rounded-2xl border border-slate-800/80 flex flex-col items-center justify-center relative overflow-hidden shadow-inner group cursor-crosshair shrink-0"
                      style={{
                        boxShadow: 'inset 0 4px 20px rgba(0,0,0,0.9)'
                      }}
                    >
                      {/* Embedded CSS Animations for high frame-rate performance */}
                      <style dangerouslySetInnerHTML={{ __html: `
                        @keyframes float-ember-studio {
                          0% { transform: translateY(0) scale(1) rotate(0deg); opacity: 0; }
                          10% { opacity: 0.8; }
                          90% { opacity: 0.4; }
                          100% { transform: translateY(-90px) scale(0.3) rotate(180deg); opacity: 0; }
                        }
                        @keyframes matrix-code-fall-studio {
                          0% { transform: translateY(-100%); opacity: 0; }
                          20% { opacity: 0.9; }
                          80% { opacity: 0.9; }
                          100% { transform: translateY(150%); opacity: 0; }
                        }
                        @keyframes cosmic-nebula-studio {
                          0% { transform: scale(1) rotate(0deg); filter: hue-rotate(0deg); opacity: 0.2; }
                          50% { transform: scale(1.15) rotate(180deg); filter: hue-rotate(180deg); opacity: 0.45; }
                          100% { transform: scale(1) rotate(360deg); filter: hue-rotate(360deg); opacity: 0.2; }
                        }
                        @keyframes shimmer-sweep-studio {
                          0% { left: -100%; }
                          100% { left: 200%; }
                        }
                      `}} />

                      {/* Live Sandbox Tag */}
                      <span className="absolute top-3 left-3 text-[9px] font-mono font-bold text-indigo-400/80 uppercase tracking-widest z-20 flex items-center gap-1.5 bg-slate-900/80 px-2.5 py-1 rounded-md border border-slate-800">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                        Interactive Showcase
                      </span>

                      {/* Score Counter / Hit indicator */}
                      {autoPlayBall && (
                        <span className="absolute top-3 right-3 text-[9px] font-mono font-bold text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded-md border border-slate-800 z-20">
                          Bounces: {showcaseScore}
                        </span>
                      )}

                      {/* Background Subtle Grid - Tinted based on skin category */}
                      <div 
                        className={`absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:12px_12px] opacity-20 transition-colors duration-300 ${
                          selectedSkin.category === 'elemental' ? 'bg-red-950/10' :
                          selectedSkin.category === 'neon' ? 'bg-green-950/10' :
                          selectedSkin.category === 'cosmic' ? 'bg-purple-950/10' : ''
                        }`} 
                      />

                      {/* Category-Specific Visual FX Backgrounds */}
                      {selectedSkin.category === 'elemental' && (
                        <div className="absolute inset-0 pointer-events-none overflow-hidden">
                          {Array.from({ length: 18 }).map((_, i) => (
                            <div
                              key={i}
                              className="absolute bottom-1 rounded-full bg-orange-500/40 blur-[1px]"
                              style={{
                                left: `${5 + i * 5.5}%`,
                                width: `${3 + (i % 3) * 2}px`,
                                height: `${3 + (i % 3) * 2}px`,
                                animation: `float-ember-studio ${1.0 + (i % 4) * 0.35}s infinite linear`,
                                animationDelay: `${i * 0.12}s`,
                              }}
                            />
                          ))}
                        </div>
                      )}

                      {selectedSkin.category === 'neon' && selectedSkin.id === 'cyber_matrix' && (
                        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-60">
                          {Array.from({ length: 15 }).map((_, i) => (
                            <div
                              key={i}
                              className="absolute top-0 text-[8px] font-mono text-emerald-500/40 select-none overflow-hidden leading-none"
                              style={{
                                left: `${4 + i * 7.5}%`,
                                writingMode: 'vertical-rl',
                                animation: `matrix-code-fall-studio ${1.8 + (i % 3) * 0.6}s infinite linear`,
                                animationDelay: `${i * 0.15}s`,
                              }}
                            >
                              {Array.from({ length: 8 }).map((_, j) => (
                                <span key={j}>{(i + j) % 2 === 0 ? '0' : '1'}</span>
                              ))}
                            </div>
                          ))}
                        </div>
                      )}

                      {selectedSkin.category === 'cosmic' && (
                        <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
                          <div 
                            className="w-40 h-40 rounded-full blur-2xl opacity-20"
                            style={{
                              background: `radial-gradient(circle, ${selectedSkin.primaryColor} 0%, transparent 75%)`,
                              animation: 'cosmic-nebula-studio 8s infinite linear',
                            }}
                          />
                        </div>
                      )}

                      {selectedSkin.category === 'legend' && (
                        <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
                          <div className="w-32 h-32 rounded-full border-2 border-indigo-500/10 animate-ping opacity-30" style={{ animationDuration: '3s' }} />
                          <div className="w-20 h-20 rounded-full border border-amber-400/20 animate-spin opacity-40" style={{ animationDuration: '8s' }} />
                        </div>
                      )}

                      {/* The Bouncing Ball inside Sandbox */}
                      {autoPlayBall && (
                        <motion.div
                          style={{
                            left: `${ballPos.x}%`,
                            top: `${ballPos.y}%`,
                          }}
                          animate={isHitting ? { scale: [1, 1.4, 1] } : {}}
                          transition={{ duration: 0.15 }}
                          className="absolute w-3 h-3 rounded-full z-20 pointer-events-none"
                        >
                          <div 
                            className="w-full h-full rounded-full"
                            style={{
                              backgroundColor: '#ffffff',
                              boxShadow: `0 0 14px 3px ${selectedSkin.glowColor || '#ffffff'}`,
                            }}
                          />
                        </motion.div>
                      )}

                      {/* Selected/Hovered Paddle Preview */}
                      <div
                        className="absolute h-4.5 rounded-full z-10 transition-shadow duration-150 flex items-center justify-center pointer-events-none"
                        style={{
                          left: `${paddleX}%`,
                          bottom: '18%', // aligned with paddleY (82%)
                          transform: 'translateX(-50%)',
                          width: '7.5rem', // 120px
                          background: `linear-gradient(90deg, ${selectedSkin.primaryColor}, ${selectedSkin.secondaryColor})`,
                          boxShadow: isHitting 
                            ? `0 0 ${glowStrength + 15}px ${selectedSkin.glowColor}` 
                            : `0 0 ${glowStrength}px ${selectedSkin.glowColor}`,
                          border: `1.5px solid ${selectedSkin.primaryColor}`,
                        }}
                      >
                        {/* Sweep highlight animation for premium skins */}
                        {(selectedSkin.category === 'legend' || selectedSkin.category === 'cosmic' || selectedSkin.category === 'neon') && (
                          <div 
                            className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12 overflow-hidden pointer-events-none"
                            style={{
                              animation: 'shimmer-sweep-studio 2.5s infinite ease-in-out',
                              animationDelay: '0.5s',
                            }}
                          />
                        )}
                        {/* Inner glow line */}
                        <div className="absolute inset-x-2 top-0.5 h-0.5 bg-white/40 rounded-full" />
                        <span className="text-xs select-none">{selectedSkin.icon}</span>
                      </div>

                      {/* Touch Drag Hint */}
                      <div className="absolute bottom-3 inset-x-0 text-center pointer-events-none">
                        <span className="text-[10px] text-indigo-300 font-bold bg-slate-900/70 px-3 py-1 rounded-full backdrop-blur-sm border border-slate-800">
                          Hover / Slide mouse or finger to bounce target ball
                        </span>
                      </div>
                    </div>

                    {/* Selected Skin Description Card */}
                    <div className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-4 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{selectedSkin.icon}</span>
                          <span className="text-sm font-black text-white">{selectedSkin.name}</span>
                          <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded border ${
                            selectedSkin.category === 'legend' ? 'bg-amber-500/20 border-amber-400 text-amber-300' :
                            selectedSkin.category === 'cosmic' ? 'bg-purple-500/20 border-purple-400 text-purple-300' :
                            selectedSkin.category === 'elemental' ? 'bg-rose-500/20 border-rose-400 text-rose-300' :
                            'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                          }`}>
                            {selectedSkin.category}
                          </span>
                        </div>
                        {isSelectedSkinEquipped && (
                          <span className="text-[10px] text-emerald-400 font-black flex items-center gap-1 bg-emerald-950/40 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                            <Check size={10} /> Equipped
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed italic">
                        "{selectedSkin.description}"
                      </p>
                    </div>
                  </div>

                  {/* Right block: Live customization sliders and target practice */}
                  <div className="md:col-span-5 flex flex-col gap-4">
                    
                    {/* Live Customization sliders container */}
                    <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-3.5">
                      <div className="flex items-center gap-2 mb-1 border-b border-slate-800 pb-2">
                        <Sliders size={16} className="text-indigo-400" />
                        <span className="text-xs font-black tracking-wider uppercase text-indigo-300">
                          Customization Bar
                        </span>
                      </div>

                      {/* Glow Intensity Slider */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-slate-400">Glow Intensity (Spread)</span>
                          <span className="text-indigo-300 font-mono">{glowStrength}px</span>
                        </div>
                        <input 
                          type="range"
                          min="8"
                          max="48"
                          value={glowStrength}
                          onChange={(e) => setGlowStrength(Number(e.target.value))}
                          className="w-full accent-indigo-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      {/* Speed / Particle Slider */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-slate-400">VFX Speed & Particles</span>
                          <span className="text-indigo-300 font-mono">{vfxSpeed}%</span>
                        </div>
                        <input 
                          type="range"
                          min="10"
                          max="50"
                          value={vfxSpeed}
                          onChange={(e) => setVfxSpeed(Number(e.target.value))}
                          className="w-full accent-indigo-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      {/* Target Practice Switch Toggle */}
                      <div className="flex items-center justify-between border-t border-slate-800/60 pt-3 mt-1">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-300">Physics Bouncing Ball</span>
                          <span className="text-[10px] text-slate-500">Auto-simulates active ball targets</span>
                        </div>
                        <button
                          onClick={() => {
                            setAutoPlayBall(!autoPlayBall);
                            if (!autoPlayBall) {
                              setShowcaseScore(0);
                            }
                          }}
                          className={`px-3 py-1 rounded-full text-[10px] font-black tracking-wider transition-all duration-150 border cursor-pointer ${
                            autoPlayBall 
                              ? 'bg-indigo-950/80 border-indigo-500/50 text-indigo-300' 
                              : 'bg-slate-900 border-slate-800 text-slate-500'
                          }`}
                        >
                          {autoPlayBall ? 'ENABLED' : 'DISABLED'}
                        </button>
                      </div>
                    </div>

                    {/* Quick Purchase / Equip Contextual Action Card */}
                    <div className="bg-gradient-to-b from-indigo-950/40 to-slate-950/40 border border-indigo-500/20 rounded-2xl p-4 flex flex-col gap-3.5 mt-auto">
                      <div className="flex items-center justify-between text-xs font-bold text-indigo-200">
                        <span>Current Selection Action</span>
                        <span className="text-[10px] text-slate-400">Direct Checkout</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-2xl">{selectedSkin.icon}</div>
                        <div>
                          <div className="text-sm font-black text-white">{selectedSkin.name}</div>
                          <div className="text-[10px] text-slate-400">
                            {isSelectedSkinOwned ? 'Already purchased' : `Requires ${selectedSkin.price} coins`}
                          </div>
                        </div>
                      </div>

                      {/* Main Action buttons for current skin */}
                      {isSelectedSkinEquipped ? (
                        <button
                          disabled
                          className="w-full py-2 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-black text-xs rounded-xl flex items-center justify-center gap-1.5"
                        >
                          <Check size={14} className="text-emerald-400" />
                          <span>Equipped & Active</span>
                        </button>
                      ) : isSelectedSkinOwned ? (
                        <button
                          onClick={() => handleEquipSkin(selectedSkin.id)}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-98 text-white font-black text-xs rounded-xl cursor-pointer transition-all border border-indigo-400/30 flex items-center justify-center gap-1"
                        >
                          <Zap size={14} />
                          <span>Equip {selectedSkin.name}</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleBuySkin(selectedSkin)}
                          disabled={!canAffordSelectedSkin}
                          className={`w-full py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            canAffordSelectedSkin
                              ? 'bg-amber-500 hover:bg-amber-400 active:scale-98 text-slate-950 border border-amber-300'
                              : 'bg-slate-800 text-slate-500 border border-slate-700/60 opacity-60 cursor-not-allowed'
                          }`}
                        >
                          {canAffordSelectedSkin ? (
                            <>
                              <Coins size={14} className="text-slate-950" />
                              <span>Buy & Equip for {selectedSkin.price} Coins</span>
                            </>
                          ) : (
                            <>
                              <Lock size={14} />
                              <span>Locked ({selectedSkin.price} Coins)</span>
                            </>
                          )}
                        </button>
                      )}

                      {/* Link to marketplace */}
                      <button
                        onClick={() => setActiveTab('marketplace')}
                        className="text-center text-[10px] font-black text-indigo-400 hover:text-indigo-300 hover:underline cursor-pointer tracking-wider uppercase mt-1"
                      >
                        Browse all skins inside marketplace →
                      </button>
                    </div>

                  </div>
                </motion.div>
              ) : (
                /* TAB 2: SKINS MARKETPLACE SCREEN */
                <motion.div
                  key="marketplace-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="flex flex-col gap-4 flex-1"
                >
                  {/* Category Filter buttons */}
                  <div className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-slate-800/60 scrollbar-none shrink-0">
                    {categories.map((cat) => {
                      const isActive = activeCategory === cat.id;
                      const count = cat.id === 'all' 
                        ? PADDLE_SKINS.length 
                        : PADDLE_SKINS.filter(s => s.category === cat.id).length;

                      return (
                        <button
                          key={cat.id}
                          onClick={() => setActiveCategory(cat.id as any)}
                          className={`relative px-3 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                            isActive 
                              ? 'text-white' 
                              : 'text-slate-400 hover:text-slate-300'
                          }`}
                        >
                          {isActive && (
                            <motion.div
                              layoutId="activeCategoryPill"
                              className="absolute inset-0 bg-indigo-600/20 border border-indigo-500/40 rounded-xl -z-10"
                              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                            />
                          )}
                          <span>{cat.icon}</span>
                          <span>{cat.name}</span>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
                            isActive ? 'bg-indigo-500/30 text-indigo-200' : 'bg-slate-800 text-slate-500'
                          }`}>
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Skins Grid List (Optimized into 3 columns on desktop!) */}
                  <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pb-4">
                    {filteredSkins.map((skin) => {
                      const isOwned = ownedSkins.includes(skin.id);
                      const isEquipped = equippedSkinId === skin.id;
                      const canAfford = currentCoins >= skin.price;
                      const isSelected = selectedSkin.id === skin.id;

                      return (
                        <div
                          key={skin.id}
                          onClick={() => setSelectedSkin(skin)}
                          className={`bg-slate-950/80 border rounded-2xl p-3.5 flex flex-col justify-between transition-all relative overflow-hidden cursor-pointer ${
                            isSelected
                              ? 'border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.2)] bg-slate-950'
                              : isEquipped
                              ? 'border-indigo-500/40'
                              : isOwned
                              ? 'border-slate-800 hover:border-slate-700'
                              : 'border-slate-800/80 opacity-90 hover:border-slate-700/60'
                          }`}
                        >
                          {/* Top Header & Price Tag */}
                          <div className="flex items-center justify-between mb-2 gap-1">
                            <span className="text-xs font-black text-slate-100 flex items-center gap-1.5 truncate">
                              <span>{skin.icon}</span>
                              <span className="truncate">{skin.name}</span>
                            </span>

                            <div className="flex items-center gap-1 shrink-0">
                              {/* Price Badge */}
                              <span
                                className={`text-[9px] font-mono font-black px-2 py-0.5 rounded-full border flex items-center gap-1 ${
                                  isOwned
                                    ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-300'
                                    : canAfford
                                    ? 'bg-amber-950/80 border-amber-500/40 text-amber-300'
                                    : 'bg-slate-900 border-slate-700 text-slate-400'
                                }`}
                              >
                                <Coins size={10} className={isOwned ? 'text-emerald-400' : 'text-amber-400'} />
                                <span>{isOwned ? 'OWNED' : `${skin.price}`}</span>
                              </span>

                              <span
                                className={`text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded border ${
                                  skin.category === 'legend'
                                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                                    : skin.category === 'cosmic'
                                    ? 'bg-purple-500/20 border-purple-400 text-purple-300'
                                    : skin.category === 'elemental'
                                    ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                                    : 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                                }`}
                              >
                                {skin.category}
                              </span>
                            </div>
                          </div>

                          {/* Mini Thumbnail Animated Preview Image */}
                          <div className="w-full h-14 bg-slate-900/90 rounded-xl border border-slate-800/60 flex items-center justify-center relative my-1.5 overflow-hidden shadow-inner">
                            {/* Background subtle scanline or grid */}
                            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:8px_8px] opacity-40" />

                            {/* Miniature Animated Ball */}
                            <motion.div
                              animate={{ x: [-20, 20, -20] }}
                              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                              className="absolute w-1.5 h-1.5 rounded-full bg-white/90 z-10"
                              style={{
                                boxShadow: `0 0 6px ${skin.glowColor}`,
                              }}
                            />

                            {/* Miniature Animated Paddle */}
                            <motion.div
                              animate={{ y: [-2, 2, -2] }}
                              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                              className="w-16 h-3 rounded-full relative z-0"
                              style={{
                                background: `linear-gradient(90deg, ${skin.primaryColor}, ${skin.secondaryColor})`,
                                boxShadow: `0 0 10px ${skin.glowColor}`,
                                border: `1px solid ${skin.primaryColor}`,
                              }}
                            />
                          </div>

                          {/* Skin Description */}
                          <p className="text-[10px] text-slate-400 leading-normal mb-2.5 line-clamp-1">
                            {skin.description}
                          </p>

                          {/* Action Buttons */}
                          <div className="flex gap-2">
                            {/* Left button: Equip/Buy action */}
                            <div className="flex-1">
                              {isEquipped ? (
                                <button
                                  disabled
                                  className="w-full py-1.5 bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-black text-[11px] rounded-xl flex items-center justify-center gap-1 shadow"
                                >
                                  <Check size={12} className="text-emerald-400" />
                                  <span>{t('equipped', currentLang)}</span>
                                </button>
                              ) : isOwned ? (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEquipSkin(skin.id);
                                  }}
                                  className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 active:scale-98 text-white font-black text-[11px] rounded-xl cursor-pointer transition-all shadow border border-indigo-400/30"
                                >
                                  {t('equip', currentLang)}
                                </button>
                              ) : (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleBuySkin(skin);
                                  }}
                                  disabled={!canAfford}
                                  className={`w-full py-1.5 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 transition-all shadow cursor-pointer ${
                                    canAfford
                                      ? 'bg-amber-500 hover:bg-amber-400 active:scale-98 text-slate-950 border border-amber-300'
                                      : 'bg-slate-800 text-slate-500 border border-slate-700/60 opacity-60 cursor-not-allowed'
                                  }`}
                                >
                                  {canAfford ? (
                                    <>
                                      <Coins size={12} className="text-slate-950" />
                                      <span>
                                        {t('buyFor', currentLang)} {skin.price}
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <Lock size={12} />
                                      <span>{skin.price} Coins</span>
                                    </>
                                  )}
                                </button>
                              )}
                            </div>

                            {/* Right button: Preview in Sandbox */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedSkin(skin);
                                setActiveTab('studio');
                              }}
                              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700/60 hover:border-slate-600 rounded-xl text-slate-300 hover:text-white transition-all cursor-pointer flex items-center justify-center shrink-0"
                              title="Interactive Live Sandbox Preview"
                            >
                              <PlayCircle size={14} className="text-indigo-400" />
                            </button>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
