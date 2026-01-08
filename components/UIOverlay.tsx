import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Level } from '../types';

interface UIOverlayProps {
  level: Level;
  syncProgress: number;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ level, syncProgress }) => {
  const syncPercentage = Math.round(syncProgress * 100);

  return (
    <div className="absolute inset-0 pointer-events-none p-12 flex flex-col justify-between z-10 overflow-hidden">
      {/* Top Bar: Minimal Telemetry */}
      <div className="flex justify-between items-start opacity-60">
        <motion.div 
          initial={{ x: -20, opacity: 0 }} 
          animate={{ x: 0, opacity: 1 }}
        >
          <div className="text-[10px] tracking-[0.5em] text-cyan-400 uppercase mb-1">Sector_Frequency</div>
          <h2 className="text-2xl font-orbitron font-bold tracking-widest">
            {level.name}
          </h2>
        </motion.div>

        <motion.div 
          initial={{ x: 20, opacity: 0 }} 
          animate={{ x: 0, opacity: 1 }}
          className="text-right"
        >
          <div className="text-[10px] tracking-[0.5em] text-cyan-400 uppercase mb-1">Status_Check</div>
          <div className="text-xl font-orbitron font-bold">
            SYNC_{syncPercentage}%
          </div>
        </motion.div>
      </div>

      {/* Center Instruction (Auto-fades) */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <AnimatePresence>
          {level.instruction && syncProgress < 0.2 && (
            <motion.div
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 0.6, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 1 }}
              className="text-center px-10"
            >
              <p className="text-xl md:text-2xl font-rajdhani uppercase tracking-[0.6em] text-white/80">
                {level.instruction}
              </p>
              <div className="mt-4 flex gap-2 justify-center">
                 <div className="w-1 h-1 bg-cyan-400 rounded-full animate-ping" />
                 <div className="w-1 h-1 bg-cyan-400 rounded-full animate-ping delay-75" />
                 <div className="w-1 h-1 bg-cyan-400 rounded-full animate-ping delay-150" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Telemetry: Progress Pulse */}
      <div className="flex flex-col items-center gap-6 w-full max-w-xl mx-auto opacity-80">
        <div className="relative w-full h-[2px] bg-white/10 overflow-hidden">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-cyan-400 shadow-[0_0_15px_#00f2ff]"
            animate={{ width: `${syncPercentage}%` }}
            transition={{ type: 'spring', damping: 20 }}
          />
        </div>
        <div className="flex gap-8 text-[9px] tracking-[1em] text-white/30 uppercase font-orbitron">
           <span className={syncPercentage > 20 ? "text-cyan-500" : ""}>Oscillation</span>
           <span className={syncPercentage > 50 ? "text-cyan-500" : ""}>Resonance</span>
           <span className={syncPercentage > 90 ? "text-cyan-500" : ""}>Unity</span>
        </div>
      </div>

      {/* Edge Decor */}
      <div className="absolute left-8 top-1/2 -translate-y-1/2 opacity-20 hidden md:block">
        <div className="rotate-90 origin-left text-[9px] tracking-[1.5em] uppercase whitespace-nowrap">
           NEURAL_ECHO_LINK_ACTIVE // GESTURE_MODE_ENABLED
        </div>
      </div>
      
      {/* Hidden Gesture Hint (Top Edge) */}
      <motion.div 
        animate={{ y: [0, 10, 0] }} 
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute top-2 left-1/2 -translate-x-1/2 w-8 h-1 bg-white/5 rounded-full"
      />
    </div>
  );
};

export default UIOverlay;
