import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquareQuote, Volume2 } from 'lucide-react';
import { announcerManager, AnnouncerMessage } from '../utils/announcer';

interface AnnouncerOverlayProps {
  enabled?: boolean;
}

export const AnnouncerOverlay: React.FC<AnnouncerOverlayProps> = ({ enabled = true }) => {
  const [message, setMessage] = useState<AnnouncerMessage | null>(null);

  useEffect(() => {
    if (!enabled) {
      setMessage(null);
      return;
    }
    const unsubscribe = announcerManager.subscribe((msg) => {
      setMessage(msg);
    });
    return () => unsubscribe();
  }, [enabled]);

  if (!enabled || !message) return null;

  return (
    <AnimatePresence>
      {/* Subtitle style commentary bar at the bottom of screen */}
      <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-40 pointer-events-none w-full max-w-md px-3 flex justify-center">
        <motion.div
          key={message.id}
          initial={{ opacity: 0, y: 15, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="bg-slate-950/90 border border-amber-500/40 backdrop-blur-md px-4 py-2 rounded-2xl shadow-2xl flex items-center gap-2.5 max-w-full text-left"
        >
          <div className="p-1 rounded-lg bg-amber-500/20 text-amber-400 shrink-0 border border-amber-500/30">
            <MessageSquareQuote size={14} className="animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] font-mono uppercase tracking-widest text-amber-400/90 font-bold">
              ANNOUNCER
            </span>
            <span className="text-xs sm:text-sm font-bold text-amber-200 tracking-wide drop-shadow-sm">
              "{message.text}"
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
