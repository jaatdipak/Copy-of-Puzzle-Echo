
export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  LEVEL_SELECT = 'LEVEL_SELECT',
  LEVEL_COMPLETE = 'LEVEL_COMPLETE',
  BOSS_INTRO = 'BOSS_INTRO'
}

export enum Modality {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  AUDIO = 'AUDIO'
}

export interface GameSettings {
  showWaves: boolean;
  showConnections: boolean;
  showRipples: boolean;
  silentMode: boolean;
}

export type GestureType = 'tap' | 'swipe' | 'longpress' | 'doubletap' | 'pinch';

export interface Node {
  id: string;
  x: number;
  y: number;
  phase: number; // 0 to 1 (Phase alignment)
  rotation: number; // Visual rotation (0 to 360)
  frequency: number; // Speed of pulse / rate of change
  type: 'standard' | 'emitter' | 'reflector' | 'void';
  connections: string[]; // IDs of other nodes it influences
}

export interface Level {
  id: number;
  name: string;
  nodes: Node[];
  targetSync: number; // Required synchronization percentage (0-1)
  isBoss: boolean;
  instruction?: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}
