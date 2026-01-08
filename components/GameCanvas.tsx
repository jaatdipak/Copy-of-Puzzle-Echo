
import React, { useRef, useEffect, useCallback, useState } from 'react';
import { Level, Node, Particle, GameSettings, Modality } from '../types';
import { COLORS } from '../constants';
import { sound } from './SoundEngine';
import { GoogleGenAI } from '@google/genai';

interface GameCanvasProps {
  level: Level;
  onSyncChange: (sync: number) => void;
  onComplete: () => void;
  settings: GameSettings;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ level, onSyncChange, onComplete, settings }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef<Node[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const isCompletedRef = useRef(false);
  const timeRef = useRef(0);
  const lastSyncUpdateRef = useRef(0);
  const hoveredNodeIdRef = useRef<string | null>(null);
  const lastMilestoneRef = useRef<number>(0);
  
  // Hint State
  const [aiHint, setAiHint] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const hintTimeoutRef = useRef<number | null>(null);

  // Synthetic frequency data for visual-only "audio" resonance
  const syntheticFreqRef = useRef<number[]>(new Array(64).fill(0));

  // Gesture State
  const dragStartRef = useRef<{ x: number, y: number, time: number } | null>(null);
  const lastTapTimeRef = useRef<number>(0);
  const longPressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    nodesRef.current = level.nodes.map(n => ({ ...n, rotation: n.rotation ?? 0 }));
    isCompletedRef.current = false;
    particlesRef.current = [];
    timeRef.current = 0;
    hoveredNodeIdRef.current = null;
    lastMilestoneRef.current = 0;
    setAiHint(null);
    sound.init();
  }, [level]);

  const createParticles = (x: number, y: number, color: string, count: number = 20, speedMult: number = 1) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x, y,
        vx: (Math.random() - 0.5) * 10 * speedMult,
        vy: (Math.random() - 0.5) * 10 * speedMult,
        life: 1.0,
        size: Math.random() * 4 + 1,
        color
      });
    }
  };

  const fetchHarmonicInsight = async (sync: number) => {
    if (isAiLoading) return;
    setIsAiLoading(true);
    sound.playInteraction('neural', 0.5);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      // Step 1: Generate cryptic text hint with Deep Thinking and Search Grounding
      const textResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are the Neural Echo, a cryptic harmonic guide for a futuristic puzzle game.
        Current Level: "${level.name}".
        Target Resonance: ${level.targetSync * 100}%.
        Current Resonance: ${Math.round(sync * 100)}%.
        State: ${nodesRef.current.length} harmonic nodes detected.
        Task: Provide a short, atmospheric, cryptic hint (max 10 words). Use Google Search to find a real-world scientific phenomenon related to resonance or harmonics (e.g. Tacoma Narrows, Schumann Resonance, Chladni figures) and weave a reference to it into your whisper.`,
        config: {
          thinkingConfig: { thinkingBudget: 4000 },
          tools: [{ googleSearch: {} }]
        }
      });

      const hintText = textResponse.text || "FREQUENCY DRIFT DETECTED. REALIGN.";
      setAiHint(hintText);
      sound.playInteraction('hint', 0.5);

      // Step 2: Generate TTS audio for the hint
      const ttsResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say in a calm, ethereal, robotic whisper: ${hintText}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const audioData = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (audioData) {
        sound.playNeuralWhisper(audioData);
      }

      if (hintTimeoutRef.current) window.clearTimeout(hintTimeoutRef.current);
      hintTimeoutRef.current = window.setTimeout(() => setAiHint(null), 8000);
    } catch (err) {
      console.error("Neural Sync Failed", err);
      setAiHint("NEURAL LINK SEVERED. REBOOTING...");
    } finally {
      setIsAiLoading(false);
    }
  };

  const triggerMilestoneBurst = (sync: number, width: number, height: number) => {
    const thresholds = [0.5, 0.75, 1.0];
    for (const threshold of thresholds) {
      if (sync >= threshold && lastMilestoneRef.current < threshold) {
        lastMilestoneRef.current = threshold;
        const intensity = threshold === 1.0 ? 3 : threshold === 0.75 ? 2 : 1;
        nodesRef.current.forEach(node => {
          createParticles(node.x * width, node.y * height, threshold === 1.0 ? COLORS.success : COLORS.primary, 20 * intensity, 1.5 * intensity);
        });
        if (threshold >= 0.75) {
          createParticles(width / 2, height / 2, threshold === 1.0 ? COLORS.secondary : COLORS.primary, 50 * intensity, 2 * intensity);
        }
        if (threshold < 1.0) sound.playInteraction('hover', 0.5);
      }
    }
  };

  const findNodeAt = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    return nodesRef.current.find(node => {
      const nx = node.x * canvas.width;
      const ny = node.y * canvas.height;
      return Math.sqrt((x - nx) ** 2 + (y - ny) ** 2) < 55;
    });
  }, []);

  const triggerNode = (node: Node, xPercent: number) => {
    sound.playInteraction('tap', xPercent);
    nodesRef.current = nodesRef.current.map(n => {
      if (n.id === node.id) return { ...n, phase: (n.phase + 0.125) % 1.0 };
      if (node.connections.includes(n.id)) return { ...n, phase: (n.phase + 0.05) % 1.0 };
      return n;
    });
  };

  const rotateNode = (node: Node, deltaX: number, xPercent: number) => {
    sound.playInteraction('swipe', xPercent);
    nodesRef.current = nodesRef.current.map(n => {
      if (n.id === node.id) return { 
        ...n, 
        frequency: Math.max(0.5, Math.min(2.5, n.frequency + (deltaX > 0 ? 0.1 : -0.1))),
        rotation: (n.rotation + deltaX) % 360
      };
      return n;
    });
  };

  const handlePointerDown = (clientX: number, clientY: number) => {
    const node = findNodeAt(clientX, clientY);
    dragStartRef.current = { x: clientX, y: clientY, time: Date.now() };
    
    // Double Tap detection
    const now = Date.now();
    if (now - lastTapTimeRef.current < 300) {
      if (!node) {
        // Trigger AI Hint on background double-tap
        const sync = calculateSync();
        fetchHarmonicInsight(sync);
        createParticles(clientX, clientY, COLORS.accent, 40, 2);
      }
      lastTapTimeRef.current = 0; // Reset
    } else {
      lastTapTimeRef.current = now;
    }

    if (node) {
      longPressTimerRef.current = window.setTimeout(() => {
        sound.playInteraction('complete', clientX / window.innerWidth);
        nodesRef.current = nodesRef.current.map(n => n.id === node.id ? { ...n, frequency: 1, phase: 0 } : n);
      }, 600);
    }
  };

  const handlePointerUp = (clientX: number, clientY: number) => {
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    if (dragStartRef.current) {
      const deltaX = clientX - dragStartRef.current.x;
      const deltaY = clientY - dragStartRef.current.y;
      const distance = Math.sqrt(deltaX ** 2 + deltaY ** 2);
      const node = findNodeAt(dragStartRef.current.x, dragStartRef.current.y);
      const xPercent = clientX / window.innerWidth;
      if (distance < 10) { if (node) triggerNode(node, xPercent); }
      else if (Math.abs(deltaX) > 20) { if (node) rotateNode(node, deltaX, xPercent); }
    }
    dragStartRef.current = null;
  };

  const calculateSync = () => {
    const nodes = nodesRef.current;
    if (nodes.length <= 1) return 1;
    let diffSum = 0;
    let count = 0;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const diff = Math.abs(nodes[i].phase - nodes[j].phase);
        diffSum += Math.min(diff, 1 - diff);
        count++;
      }
    }
    return Math.max(0, 1 - (diffSum / count * 3.5));
  };

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    const { width, height } = ctx.canvas;
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, width, height);
    
    timeRef.current += 0.016;
    const time = timeRef.current;
    const baseEnergy = (Math.sin(time * 1.2) + Math.cos(time * 1.8) + 2) / 4;
    for(let i = 0; i < syntheticFreqRef.current.length; i++) {
      syntheticFreqRef.current[i] = (Math.sin(time * (0.5 + i * 0.1)) + 1) / 2 * baseEnergy;
    }

    const totalSync = calculateSync();
    if (performance.now() - lastSyncUpdateRef.current > 100) {
      onSyncChange(totalSync);
      sound.updateAmbientIntensity(totalSync);
      triggerMilestoneBurst(totalSync, width, height);
      lastSyncUpdateRef.current = performance.now();
    }

    if (totalSync >= level.targetSync && !isCompletedRef.current) {
      isCompletedRef.current = true;
      sound.playInteraction('complete', 0.5);
      setTimeout(onComplete, 1500);
    }

    // Render Background
    if (settings.showWaves) {
      ctx.beginPath();
      const slice = width / syntheticFreqRef.current.length;
      ctx.strokeStyle = `rgba(0, 242, 255, ${0.05 + totalSync * 0.15})`;
      ctx.lineWidth = 3;
      syntheticFreqRef.current.forEach((val, i) => {
        const y = height - (val * height / 3);
        if (i === 0) ctx.moveTo(i * slice, y);
        else ctx.quadraticCurveTo((i-0.5)*slice, y, i*slice, y);
      });
      ctx.stroke();
    }

    // AI Hint Overlay Visualization
    if (isAiLoading) {
      ctx.beginPath();
      const waveY = height / 2;
      ctx.moveTo(0, waveY);
      for (let x = 0; x < width; x += 10) {
        const y = waveY + Math.sin(x * 0.01 + time * 10) * 50;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = COLORS.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Node Render
    nodesRef.current.forEach(node => {
      const nx = node.x * width;
      const ny = node.y * height;
      const pulse = (Math.sin(time * (5 * node.frequency) + node.phase * Math.PI * 2) + 1) / 2;
      const isHovered = hoveredNodeIdRef.current === node.id;
      const glow = ctx.createRadialGradient(nx, ny, 0, nx, ny, 120 * (1 + baseEnergy * 0.3));
      glow.addColorStop(0, `rgba(0, 242, 255, ${0.1 * pulse * (isHovered ? 2 : 1)})`);
      glow.addColorStop(1, 'rgba(0, 242, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(nx-150, ny-150, 300, 300);
      if (settings.showRipples) {
        for (let i = 0; i < 3; i++) {
          const rTime = (time * 1.5 + i / 3 + node.phase) % 1;
          ctx.beginPath();
          ctx.arc(nx, ny, rTime * 200, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 242, 255, ${(1 - rTime) * 0.4})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      ctx.save();
      ctx.translate(nx, ny);
      ctx.rotate(node.rotation * Math.PI / 180);
      ctx.beginPath(); ctx.arc(0, 0, 35, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.stroke();
      const angle = node.phase * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(angle) * 35, Math.sin(angle) * 35);
      ctx.strokeStyle = COLORS.primary; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = COLORS.primary; ctx.beginPath(); ctx.arc(0, 0, 10 + pulse * 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    if (settings.showConnections) {
      nodesRef.current.forEach(n => n.connections.forEach(id => {
        const t = nodesRef.current.find(x => x.id === id);
        if (t) {
          ctx.beginPath(); ctx.moveTo(n.x * width, n.y * height); ctx.lineTo(t.x * width, t.y * height);
          ctx.strokeStyle = `rgba(0, 242, 255, ${0.2 + totalSync * 0.5})`;
          ctx.setLineDash([10, 5]); ctx.stroke(); ctx.setLineDash([]);
        }
      }));
    }

    particlesRef.current = particlesRef.current.filter(p => p.life > 0);
    particlesRef.current.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.life -= 0.02;
      ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

  }, [level, onComplete, onSyncChange, settings, isAiLoading]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let animId: number;
    const loop = () => { draw(ctx); animId = requestAnimationFrame(loop); };
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    window.addEventListener('resize', resize);
    resize();
    loop();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, [draw]);

  return (
    <div className="absolute inset-0 z-0">
      <canvas 
        ref={canvasRef}
        onMouseDown={(e) => handlePointerDown(e.clientX, e.clientY)}
        onMouseUp={(e) => handlePointerUp(e.clientX, e.clientY)}
        onTouchStart={(e) => handlePointerDown(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchEnd={(e) => handlePointerUp(e.changedTouches[0].clientX, e.changedTouches[0].clientY)}
        onMouseMove={(e) => {
          const node = findNodeAt(e.clientX, e.clientY);
          if (node && hoveredNodeIdRef.current !== node.id) sound.playInteraction('hover', e.clientX / window.innerWidth);
          hoveredNodeIdRef.current = node ? node.id : null;
        }}
        className="absolute inset-0 cursor-crosshair"
      />
      
      {/* AI Whisper Overlay */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-10">
        {(aiHint || isAiLoading) && (
          <div className="max-w-md bg-black/40 backdrop-blur-xl border border-accent/30 p-8 rounded-[2rem] text-center shadow-[0_0_40px_rgba(112,0,255,0.2)]">
            {isAiLoading ? (
              <div className="flex flex-col items-center gap-4">
                <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                <p className="text-accent text-xs font-orbitron tracking-[0.5em] animate-pulse">ESTABLISHING_NEURAL_LINK</p>
              </div>
            ) : (
              <p className="text-xl md:text-2xl font-rajdhani text-white/90 leading-relaxed tracking-wider uppercase drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                {aiHint}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GameCanvas;
