
import { Level } from './types';

export const COLORS = {
  primary: '#00f2ff', // Cyan Neon
  secondary: '#ff00ea', // Magenta Neon
  accent: '#7000ff', // Purple Neon
  success: '#00ffaa',
  bg: '#050505',
  glass: 'rgba(255, 255, 255, 0.05)',
  glassBorder: 'rgba(255, 255, 255, 0.1)'
};

export const INITIAL_LEVELS: Level[] = [
  {
    id: 1,
    name: "Convergence I",
    targetSync: 0.95,
    isBoss: false,
    instruction: "Tap nodes to shift their phase. Align the ripples.",
    nodes: [
      // Fix: Added missing rotation property
      { id: '1', x: 0.3, y: 0.5, phase: 0.1, rotation: 0, frequency: 1, type: 'standard', connections: [] },
      // Fix: Added missing rotation property
      { id: '2', x: 0.7, y: 0.5, phase: 0.8, rotation: 0, frequency: 1, type: 'standard', connections: [] }
    ]
  },
  {
    id: 2,
    name: "Triangulation",
    targetSync: 0.95,
    isBoss: false,
    nodes: [
      // Fix: Added missing rotation property
      { id: '1', x: 0.5, y: 0.3, phase: 0.2, rotation: 0, frequency: 1, type: 'standard', connections: [] },
      // Fix: Added missing rotation property
      { id: '2', x: 0.3, y: 0.7, phase: 0.5, rotation: 0, frequency: 1, type: 'standard', connections: [] },
      // Fix: Added missing rotation property
      { id: '3', x: 0.7, y: 0.7, phase: 0.9, rotation: 0, frequency: 1, type: 'standard', connections: [] }
    ]
  },
  {
    id: 3,
    name: "Linked Frequencies",
    targetSync: 0.95,
    isBoss: false,
    instruction: "Linked nodes shift together. Find the harmony.",
    nodes: [
      // Fix: Added missing rotation property
      { id: '1', x: 0.3, y: 0.4, phase: 0.1, rotation: 0, frequency: 1, type: 'standard', connections: ['2'] },
      // Fix: Added missing rotation property
      { id: '2', x: 0.5, y: 0.5, phase: 0.4, rotation: 0, frequency: 1, type: 'standard', connections: ['1', '3'] },
      // Fix: Added missing rotation property
      { id: '3', x: 0.7, y: 0.6, phase: 0.7, rotation: 0, frequency: 1, type: 'standard', connections: ['2'] }
    ]
  },
  {
    id: 10,
    name: "THE SINGULARITY",
    targetSync: 0.98,
    isBoss: true,
    instruction: "Total resonance required. The frequency is unstable.",
    nodes: [
      // Fix: Added missing rotation property
      { id: '1', x: 0.5, y: 0.2, phase: 0.1, rotation: 0, frequency: 1.2, type: 'standard', connections: ['2', '3'] },
      // Fix: Added missing rotation property
      { id: '2', x: 0.2, y: 0.5, phase: 0.3, rotation: 0, frequency: 0.8, type: 'standard', connections: ['1', '4'] },
      // Fix: Added missing rotation property
      { id: '3', x: 0.8, y: 0.5, phase: 0.6, rotation: 0, frequency: 0.8, type: 'standard', connections: ['1', '5'] },
      // Fix: Added missing rotation property
      { id: '4', x: 0.3, y: 0.8, phase: 0.8, rotation: 0, frequency: 1.1, type: 'standard', connections: ['2'] },
      // Fix: Added missing rotation property
      { id: '5', x: 0.7, y: 0.8, phase: 0.4, rotation: 0, frequency: 1.1, type: 'standard', connections: ['3'] }
    ]
  }
];
