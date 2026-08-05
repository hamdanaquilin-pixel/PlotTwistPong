import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, X, Copy, Check, Users, ShieldAlert, Sparkles, Bot, Radio } from 'lucide-react';
import { MultiplayerRoomState } from '../types';

interface MultiplayerMatchmakingModalProps {
  isOpen: boolean;
  onClose: () => void;
  multiplayerState: MultiplayerRoomState;
  onHostGame: () => void;
  onJoinGame: (code: string) => void;
  onMatchmakeGame: () => void;
  onStartSimulatedMatch?: () => void;
}

const HAMDAN_EASTER_EGGS = [
  "ello im hamdan",
  "dont wake up hamdan hes sleeping",
  "hmmm why dis taking so long",
  "ey make sure to check out other game modes!",
  "hmmmmmm",
  "oh well",
  "man have u really been here for this long?",
  "searching quantum pong sub-space...",
  "warming up the laser cannons...",
  "connecting to global ping relay...",
];

export const MultiplayerMatchmakingModal: React.FC<MultiplayerMatchmakingModalProps> = ({
  isOpen,
  onClose,
  multiplayerState,
  onHostGame,
  onJoinGame,
  onMatchmakeGame,
  onStartSimulatedMatch,
}) => {
  const [joinInput, setJoinInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Cycle through easter egg sentences every 3.2 seconds
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % HAMDAN_EASTER_EGGS.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopyCode = () => {
    if (multiplayerState.code) {
      navigator.clipboard.writeText(multiplayerState.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getInviteLink = () => {
    if (!multiplayerState.code) return '';
    if ((window as any).CrazyGamesSDKInitialized && window.CrazyGames?.SDK?.game?.inviteLink) {
      try {
        return window.CrazyGames.SDK.game.inviteLink({ roomCode: multiplayerState.code });
      } catch (e) {
        console.error('Failed to get CrazyGames invite link:', e);
      }
    }
    const origin = window.location.origin;
    const pathname = window.location.pathname;
    return `${origin}${pathname}?roomCode=${multiplayerState.code}`;
  };

  const handleCopyLink = () => {
    const link = getInviteLink();
    if (link) {
      navigator.clipboard.writeText(link);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const isSearching =
    multiplayerState.status === 'connecting' || multiplayerState.status === 'hosting' || multiplayerState.status === 'matchmaking';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-slate-900 border border-purple-500/40 rounded-3xl p-6 max-w-md w-full shadow-2xl relative flex flex-col gap-5 overflow-hidden text-center"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/80 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>

          {/* Header */}
          <div className="flex flex-col items-center gap-1">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-lg">
              <Users size={24} />
            </div>
            <h2 className="text-xl font-black text-slate-100 uppercase tracking-wider">
              ONLINE MULTIPLAYER
            </h2>
            <p className="text-xs text-slate-400">Real-time match-ups & 1v1 Room Battles</p>
          </div>

          {/* SEARCHING / MATCHMAKING STATE */}
          {isSearching ? (
            <div className="bg-slate-950/80 border border-purple-500/30 rounded-2xl p-6 flex flex-col items-center gap-4 relative overflow-hidden">
              {/* Spinning Loading Gear */}
              <div className="relative flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
                  className="text-purple-400"
                >
                  <Settings size={56} className="drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
                </motion.div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Radio size={22} className="text-cyan-400 animate-ping" />
                </div>
              </div>

              {/* Status Header */}
              <div className="flex flex-col items-center gap-1">
                <span className="text-sm font-black text-purple-200 uppercase tracking-wide flex items-center gap-2">
                  <span>WAITING FOR AN OPPONENT...</span>
                  <Sparkles size={14} className="text-amber-400 animate-spin" />
                </span>
                <span className="text-xs text-slate-400 font-mono animate-pulse">
                  loading match server...
                </span>
              </div>

              {/* Room Code Box if hosted */}
              {multiplayerState.code && (
                <div className="w-full flex flex-col gap-2 bg-slate-900/60 border border-indigo-500/30 rounded-2xl p-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">
                        Your Room Code
                      </span>
                      <span className="text-lg font-mono font-black text-cyan-300 tracking-wider">
                        {multiplayerState.code}
                      </span>
                    </div>
                    <button
                      onClick={handleCopyCode}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  
                  <div className="h-px bg-slate-800/60 my-1" />

                  <div className="flex items-center justify-between">
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">
                        Invite Link
                      </span>
                      <span className="text-[10px] font-mono text-indigo-300 truncate max-w-[180px] sm:max-w-[220px]">
                        {getInviteLink()}
                      </span>
                    </div>
                    <button
                      onClick={handleCopyLink}
                      className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                    >
                      {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Wacky Easter Egg Subtitle Sentence */}
              <div className="w-full bg-purple-950/40 border border-purple-500/20 rounded-xl p-3 min-h-[52px] flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={quoteIndex}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                    className="text-xs font-medium text-purple-300 italic tracking-wide"
                  >
                    "{HAMDAN_EASTER_EGGS[quoteIndex]}"
                  </motion.p>
                </AnimatePresence>
              </div>

              {/* Fallback to Simulated AI Match Button */}
              {onStartSimulatedMatch && (
                <button
                  onClick={onStartSimulatedMatch}
                  className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Bot size={16} /> Match With AI Rival (Instant Play)
                </button>
              )}
            </div>
          ) : (
            /* INITIAL LOBBY CONTROLS: Host or Join */
            <div className="flex flex-col gap-4">
              {/* Host Room */}
              <button
                onClick={onHostGame}
                className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs uppercase tracking-wider rounded-xl border border-indigo-500/30 shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
              >
                <Radio size={16} /> Create Private Room
              </button>

              <div className="flex items-center gap-3 mt-1">
                <div className="h-px bg-slate-800 flex-1" />
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                  JOIN WITH CODE
                </span>
                <div className="h-px bg-slate-800 flex-1" />
              </div>

              {/* Join Room Code Input Form */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter 6-digit room code"
                  value={joinInput}
                  onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                  maxLength={6}
                  className="flex-1 bg-slate-950 border border-slate-800 focus:border-purple-400 text-slate-100 rounded-xl px-3.5 py-2.5 text-xs uppercase font-mono tracking-wider outline-none text-center"
                />
                <button
                  onClick={() => {
                    if (joinInput.trim()) onJoinGame(joinInput.trim());
                  }}
                  disabled={!joinInput.trim()}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow cursor-pointer transition-colors"
                >
                  Join
                </button>
              </div>

              {/* Error Alert */}
              {multiplayerState.status === 'error' && multiplayerState.errorMessage && (
                <div className="bg-red-950/80 border border-red-500/40 rounded-xl p-3 text-xs text-red-200 flex items-center gap-2">
                  <ShieldAlert size={16} className="text-red-400 shrink-0" />
                  <span>{multiplayerState.errorMessage}</span>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
