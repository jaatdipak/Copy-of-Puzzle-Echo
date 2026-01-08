import React from 'react';
import { motion } from 'framer-motion';
import { INITIAL_LEVELS } from '../constants';
import { sound } from './SoundEngine';

interface MenuProps {
  unlockedLevels: number[];
  onSelectLevel: (id: number) => void;
}

const Menu: React.FC<MenuProps> = ({ unlockedLevels, onSelectLevel }) => {
  const handleSelect = (id: number) => {
    sound.init();
    sound.playInteraction('tap', 0.5);
    onSelectLevel(id);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-black/60 backdrop-blur-md"
    >
      <motion.div 
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-16 pointer-events-none"
      >
        <h1 className="text-7xl font-orbitron font-bold tracking-tighter text-white drop-shadow-[0_0_15px_rgba(0,242,255,0.6)]">
          PUZZLE<span className="text-cyan-400">ECHO</span>
        </h1>
        <p className="text-cyan-400/40 uppercase tracking-[1em] text-[10px] mt-4">Harmonic Resonance Hub</p>
      </motion.div>

      <div className="grid grid-cols-4 gap-6 p-10 max-w-4xl bg-white/5 border border-white/10 rounded-[3rem]">
        {Array.from({ length: 12 }).map((_, i) => {
          const levelId = i + 1;
          const isUnlocked = unlockedLevels.includes(levelId);
          const level = INITIAL_LEVELS.find(l => l.id === levelId);
          const isBoss = level?.isBoss;

          return (
            <motion.button
              key={i}
              whileHover={isUnlocked ? { scale: 1.1, backgroundColor: 'rgba(255,255,255,0.1)' } : {}}
              whileTap={isUnlocked ? { scale: 0.95 } : {}}
              onClick={() => isUnlocked && handleSelect(levelId)}
              className={`
                relative w-16 h-16 rounded-3xl flex items-center justify-center text-lg font-orbitron transition-all duration-500
                ${isUnlocked 
                  ? 'bg-white/5 border border-white/20 text-white shadow-[0_0_15px_rgba(0,0,0,0.5)]' 
                  : 'bg-black/20 border border-white/5 text-white/10 cursor-not-allowed'}
                ${isBoss && isUnlocked ? 'border-magenta-500/50 shadow-[0_0_20px_rgba(255,0,234,0.2)] text-magenta-300' : ''}
              `}
            >
              {levelId < 10 ? `0${levelId}` : levelId}
              {isUnlocked && (
                <motion.div 
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute -bottom-1 -right-1 w-2 h-2 bg-cyan-500 rounded-full blur-[1px]" 
                />
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-16 text-white/30 text-[10px] tracking-[0.5em] uppercase animate-pulse">
        Select a frequency to initialize resonance
      </div>
      
      <div className="absolute bottom-12 text-white/10 text-[8px] tracking-[1em] uppercase">
        V_1.1.2_GESTURE_ENGINE // NEURAL_LINK_STABLE
      </div>
    </motion.div>
  );
};

export default Menu;
