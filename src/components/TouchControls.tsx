import React from 'react';
import { Zap, ChevronUp, ChevronDown } from 'lucide-react';
import { GameSettings, GameMode } from '../types';

interface TouchControlsProps {
  gameMode: GameMode;
  hasLaser: boolean;
  onFireLaserP1: () => void;
  onFireLaserP2?: () => void;
  onP1UpStart: () => void;
  onP1UpEnd: () => void;
  onP1DownStart: () => void;
  onP1DownEnd: () => void;
  onP2UpStart?: () => void;
  onP2UpEnd?: () => void;
  onP2DownStart?: () => void;
  onP2DownEnd?: () => void;
  settings: GameSettings;
  multiplayerRole?: 'player1' | 'player2' | null;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  gameMode,
  hasLaser,
  onFireLaserP1,
  onFireLaserP2,
  onP1UpStart,
  onP1UpEnd,
  onP1DownStart,
  onP1DownEnd,
  onP2UpStart,
  onP2UpEnd,
  onP2DownStart,
  onP2DownEnd,
  settings,
  multiplayerRole,
}) => {
  const isTwoPlayer = gameMode === 'twoplayer';
  const showButtonsSetting = settings.showMobileButtons ?? 'auto';
  const controlMode = settings.mobileControlMode ?? 'drag_and_buttons';

  // Determine if arrow buttons should be visible
  const hideButtons = showButtonsSetting === 'off' || controlMode === 'drag_only';

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-2 select-none overflow-hidden">
      {/* Top Touch Hints */}
      <div className="w-full flex justify-between text-[10px] text-slate-400 font-semibold px-2 opacity-80 backdrop-blur-xs">
        <span className="bg-slate-950/60 px-2 py-0.5 rounded-full border border-slate-800">
          P1: Drag or ▲/▼ Buttons
        </span>
        <span className="bg-slate-950/60 px-2 py-0.5 rounded-full border border-slate-800">
          {isTwoPlayer ? 'P2: Drag or ▲/▼ Buttons' : 'Touch Screen = Drag Paddle'}
        </span>
      </div>

      {/* Main Touch Controls Bar */}
      <div className="w-full h-full flex flex-col justify-end landscape:flex-row landscape:items-center landscape:justify-between px-2 pb-2 landscape:pb-0 landscape:px-8">
        
        {/* PLAYER 1 CONTROLS (Left side) */}
        {!hideButtons && (
          <div className="pointer-events-auto flex items-center landscape:flex-col gap-2 landscape:gap-4 mb-2 landscape:mb-0">
            <div className="flex flex-col gap-2 bg-slate-950/80 p-2 rounded-3xl border border-cyan-500/40 backdrop-blur-md shadow-xl">
              <button
                onTouchStart={(e) => { e.preventDefault(); onP1UpStart(); }}
                onTouchEnd={(e) => { e.preventDefault(); onP1UpEnd(); }}
                onMouseDown={onP1UpStart}
                onMouseUp={onP1UpEnd}
                onMouseLeave={onP1UpEnd}
                aria-label="Move Player 1 Up"
                className="w-16 h-16 landscape:w-20 landscape:h-20 bg-gradient-to-b from-cyan-500/30 to-cyan-700/40 active:from-cyan-400 active:to-cyan-600 text-cyan-200 rounded-2xl border border-cyan-400/50 flex items-center justify-center cursor-pointer shadow-md active:scale-95 transition-transform"
              >
                <ChevronUp size={36} className="stroke-[3]" />
              </button>

              <button
                onTouchStart={(e) => { e.preventDefault(); onP1DownStart(); }}
                onTouchEnd={(e) => { e.preventDefault(); onP1DownEnd(); }}
                onMouseDown={onP1DownStart}
                onMouseUp={onP1DownEnd}
                onMouseLeave={onP1DownEnd}
                aria-label="Move Player 1 Down"
                className="w-16 h-16 landscape:w-20 landscape:h-20 bg-gradient-to-b from-cyan-500/30 to-cyan-700/40 active:from-cyan-400 active:to-cyan-600 text-cyan-200 rounded-2xl border border-cyan-400/50 flex items-center justify-center cursor-pointer shadow-md active:scale-95 transition-transform"
              >
                <ChevronDown size={36} className="stroke-[3]" />
              </button>
            </div>

            {hasLaser && (
              <button
                onClick={onFireLaserP1}
                className="pointer-events-auto px-5 py-4 landscape:py-6 bg-gradient-to-r from-rose-600 to-pink-600 active:from-rose-700 active:to-pink-700 text-white font-extrabold text-sm rounded-2xl border border-pink-400/60 shadow-lg flex items-center justify-center gap-2 animate-pulse cursor-pointer landscape:writing-vertical"
              >
                <Zap size={24} className="fill-current text-yellow-300" />
                <span className="landscape:hidden">P1 LASER</span>
              </button>
            )}
          </div>
        )}

        {/* Center Laser button if controls hidden or single player without arrows */}
        {hasLaser && hideButtons && (
          <div className="w-full flex justify-center items-end landscape:items-center pointer-events-auto mb-4 landscape:mb-0">
            <button
              onClick={onFireLaserP1}
              className="px-8 py-4 bg-gradient-to-r from-rose-600 to-pink-600 active:from-rose-700 active:to-pink-700 text-white font-extrabold text-lg rounded-full border border-pink-400/60 shadow-lg flex items-center gap-2 animate-bounce cursor-pointer"
            >
              <Zap size={28} className="fill-current text-yellow-300" />
              <span>FIRE LASER CANNON</span>
            </button>
          </div>
        )}

        {/* Spacer for Portrait */}
        {!isTwoPlayer && !hideButtons && (
          <div className="flex-1 hidden portrait:block"></div>
        )}

        {/* PLAYER 2 CONTROLS (Right side - 2 Player Mode) */}
        {isTwoPlayer && !hideButtons && (
          <div className="pointer-events-auto flex items-center landscape:flex-col gap-2 landscape:gap-4 self-end landscape:self-auto">
            {hasLaser && onFireLaserP2 && (
              <button
                onClick={onFireLaserP2}
                className="pointer-events-auto px-5 py-4 landscape:py-6 bg-gradient-to-r from-rose-600 to-pink-600 active:from-rose-700 active:to-pink-700 text-white font-extrabold text-sm rounded-2xl border border-pink-400/60 shadow-lg flex items-center justify-center gap-2 animate-pulse cursor-pointer landscape:writing-vertical"
              >
                <Zap size={24} className="fill-current text-yellow-300" />
                <span className="landscape:hidden">P2 LASER</span>
              </button>
            )}

            <div className="flex flex-col gap-2 bg-slate-950/80 p-2 rounded-3xl border border-rose-500/40 backdrop-blur-md shadow-xl">
              <button
                onTouchStart={(e) => { e.preventDefault(); if (onP2UpStart) onP2UpStart(); }}
                onTouchEnd={(e) => { e.preventDefault(); if (onP2UpEnd) onP2UpEnd(); }}
                onMouseDown={onP2UpStart}
                onMouseUp={onP2UpEnd}
                onMouseLeave={onP2UpEnd}
                aria-label="Move Player 2 Up"
                className="w-16 h-16 landscape:w-20 landscape:h-20 bg-gradient-to-b from-rose-500/30 to-rose-700/40 active:from-rose-400 active:to-rose-600 text-rose-200 rounded-2xl border border-rose-400/50 flex items-center justify-center cursor-pointer shadow-md active:scale-95 transition-transform"
              >
                <ChevronUp size={36} className="stroke-[3]" />
              </button>

              <button
                onTouchStart={(e) => { e.preventDefault(); if (onP2DownStart) onP2DownStart(); }}
                onTouchEnd={(e) => { e.preventDefault(); if (onP2DownEnd) onP2DownEnd(); }}
                onMouseDown={onP2DownStart}
                onMouseUp={onP2DownEnd}
                onMouseLeave={onP2DownEnd}
                aria-label="Move Player 2 Down"
                className="w-16 h-16 landscape:w-20 landscape:h-20 bg-gradient-to-b from-rose-500/30 to-rose-700/40 active:from-rose-400 active:to-rose-600 text-rose-200 rounded-2xl border border-rose-400/50 flex items-center justify-center cursor-pointer shadow-md active:scale-95 transition-transform"
              >
                <ChevronDown size={36} className="stroke-[3]" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Dedicated translucent laser cannon fire button for mobile control (Bottom-Right corner) */}
      {hasLaser && !isTwoPlayer && (
        <div className="absolute bottom-6 right-6 pointer-events-auto z-30">
          <button
            onTouchStart={(e) => {
              e.preventDefault();
              if (multiplayerRole === 'player2') {
                onFireLaserP2?.();
              } else {
                onFireLaserP1();
              }
            }}
            onClick={() => {
              if (multiplayerRole === 'player2') {
                onFireLaserP2?.();
              } else {
                onFireLaserP1();
              }
            }}
            className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-rose-600/30 active:bg-rose-500/60 border-2 border-rose-500/50 hover:bg-rose-600/40 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)] flex flex-col items-center justify-center gap-1 backdrop-blur-md cursor-pointer transition-all duration-200 animate-pulse active:scale-90"
          >
            <Zap size={28} className="fill-current text-yellow-300 animate-bounce" />
            <span className="text-[10px] font-black tracking-widest text-rose-200">FIRE</span>
          </button>
        </div>
      )}
    </div>
  );
};
