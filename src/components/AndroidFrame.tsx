import React, { useState, useEffect } from 'react';
import { Smartphone, Monitor, Wifi, Battery, Signal } from 'lucide-react';

interface AndroidFrameProps {
  children: React.ReactNode;
  showFrame: boolean;
  onToggleFrame: () => void;
}

export const AndroidFrame: React.FC<AndroidFrameProps> = ({
  children,
  showFrame,
  onToggleFrame,
}) => {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setTimeStr(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  if (!showFrame) {
    return (
      <div className="w-full h-full flex flex-col bg-slate-950 text-slate-100 relative overflow-hidden select-none">
        {children}
        <button
          onClick={onToggleFrame}
          className="fixed bottom-3 right-3 z-50 p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-full backdrop-blur-md shadow-lg border border-slate-700/50 transition-all text-xs flex items-center gap-1.5 cursor-pointer"
          title="Switch to Android Mobile View"
        >
          <Smartphone size={16} />
          <span className="hidden sm:inline font-medium">Android Frame</span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-slate-950 flex items-center justify-center p-2 sm:p-4 overflow-hidden relative select-none">
      {/* Background Cyber Glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-purple-950/20 via-slate-950 to-blue-950/20 pointer-events-none" />

      {/* Android Device Mockup Container */}
      <div className="w-full max-w-[440px] h-full max-h-[880px] bg-slate-900 border-[6px] sm:border-[10px] border-slate-800 rounded-[38px] sm:rounded-[48px] shadow-2xl shadow-purple-950/40 flex flex-col overflow-hidden relative border-t-slate-700 border-b-slate-900 ring-1 ring-slate-700/50">
        
        {/* Android Punch Hole Camera Notch */}
        <div className="w-full bg-slate-900 h-7 flex items-center justify-between px-6 pt-1 text-slate-400 text-[11px] font-semibold shrink-0 z-40 select-none">
          <span>{timeStr || '12:00'}</span>
          
          {/* Camera Dot */}
          <div className="w-3.5 h-3.5 bg-slate-950 rounded-full border border-slate-800/80 flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-indigo-950 rounded-full" />
          </div>

          <div className="flex items-center gap-1.5">
            <Signal size={12} className="text-slate-300" />
            <Wifi size={12} className="text-slate-300" />
            <Battery size={13} className="text-slate-300" />
          </div>
        </div>

        {/* Screen Content Area */}
        <div className="w-full flex-1 relative overflow-hidden flex flex-col bg-slate-950">
          {children}
        </div>

        {/* Android Home Navigation Bar */}
        <div className="w-full bg-slate-950 h-5 flex items-center justify-center shrink-0 z-40">
          <div className="w-32 h-1 bg-slate-700/60 rounded-full" />
        </div>
      </div>

      {/* Frame Toggle Floating Button */}
      <button
        onClick={onToggleFrame}
        className="fixed bottom-3 right-3 z-50 p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-full backdrop-blur-md shadow-lg border border-slate-700/50 transition-all text-xs flex items-center gap-1.5 cursor-pointer"
        title="Expand to Fullscreen"
      >
        <Monitor size={16} />
        <span className="hidden sm:inline font-medium">Fullscreen View</span>
      </button>
    </div>
  );
};
