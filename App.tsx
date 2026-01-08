import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GameState, GameSettings } from './types';
import { INITIAL_LEVELS } from './constants';
import GameCanvas from './components/GameCanvas';
import Menu from './components/Menu';
import UIOverlay from './components/UIOverlay';
import { AnimatePresence, motion } from 'framer-motion';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [currentLevelId, setCurrentLevelId] = useState<number>(1);
  const [syncProgress, setSyncProgress] = useState<number>(0);
  const [settings, setSettings] = useState<GameSettings>({
    showWaves: true,
    showConnections: true,
    showRipples: true,
    silentMode: false
  });
  
  const [unlockedLevels, setUnlockedLevels] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('puzzle_echo_unlocked');
      return saved ? JSON.parse(saved) : [1];
    } catch {
      return [1];
    }
  });

  const currentLevel = INITIAL_LEVELS.find(l => l.id === currentLevelId) || INITIAL_LEVELS[0];

  const handleLevelComplete = useCallback(() => {
    setGameState(GameState.LEVEL_COMPLETE);
    const nextLevelId = currentLevelId + 1;
    setUnlockedLevels(prev => {
      if (prev.includes(nextLevelId)) return prev;
      const updated = [...prev, nextLevelId];
      try {
        localStorage.setItem('puzzle_echo_unlocked', JSON.stringify(updated));
      } catch (e) {
        console.warn("Storage failed", e);
      }
      return updated;
    });
  }, [currentLevelId]);

  const nextLevel = useCallback(() => {
    let next = currentLevelId + 1;
    if (next === 4) next = 10; 
    if (next > 10) next = 1;

    setSyncProgress(0);
    setGameState(GameState.MENU);
    setTimeout(() => {
      setCurrentLevelId(next);
      setGameState(GameState.PLAYING);
    }, 100);
  }, [currentLevelId]);

  const handleSyncChange = useCallback((sync: number) => {
    setSyncProgress(sync);
  }, []);

  const toggleSetting = useCallback((key: keyof GameSettings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  // Global hidden gesture for Menu: Swipe Down from top
  const touchStartY = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current !== null) {
      const deltaY = e.changedTouches[0].clientY - touchStartY.current;
      if (deltaY > 150 && touchStartY.current < 100) {
        setGameState(GameState.MENU);
      }
    }
    touchStartY.current = null;
  };

  return (
    <div 
      className="relative w-full h-screen overflow-hidden bg-[#050505] font-rajdhani text-white touch-none"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <AnimatePresence mode="wait">
        {gameState === GameState.MENU && (
          <Menu 
            key="main-menu"
            unlockedLevels={unlockedLevels} 
            onSelectLevel={(id) => {
              setCurrentLevelId(id);
              setSyncProgress(0);
              setGameState(GameState.PLAYING);
            }}
          />
        )}

        {gameState === GameState.PLAYING && (
          <motion.div 
            key={`playing-${currentLevelId}`}
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="w-full h-full relative"
          >
            <GameCanvas 
              level={currentLevel} 
              onSyncChange={handleSyncChange}
              onComplete={handleLevelComplete}
              settings={settings}
            />
            <UIOverlay 
              level={currentLevel} 
              syncProgress={syncProgress} 
            />
          </motion.div>
        )}

        {gameState === GameState.LEVEL_COMPLETE && (
          <motion.div 
            key="complete-screen"
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }} 
            exit={{ opacity: 0, scale: 1.1 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/95 backdrop-blur-3xl"
            onClick={nextLevel}
          >
            <div className="pointer-events-none flex flex-col items-center">
              <h1 className="text-5xl md:text-7xl font-orbitron text-white mb-4 tracking-widest glow-cyan text-center px-4">
                RESONANCE ATTAINED
              </h1>
              <p className="text-cyan-400 text-lg md:text-xl mb-12 uppercase tracking-[0.4em] animate-pulse">
                Tap to advance frequency
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed inset-0 pointer-events-none opacity-20 z-0">
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(0,242,255,0.15),_transparent_70%)]"></div>
      </div>
    </div>
  );
};

export default App;
