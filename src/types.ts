export type Difficulty = 1 | 2 | 3;
export type DifficultyChoice = 'mixed' | Difficulty;
export type PackTone = 'lime' | 'coral' | 'violet' | 'sky' | 'pink' | 'yellow' | 'mint';
export type PlayerColor = PackTone;

export interface Word {
  id: string;
  text: string;
  level: Difficulty;
  packId: string;
}

export interface Pack {
  id: string;
  name: string;
  emoji: string;
  description: string;
  tone: PackTone;
  adult?: boolean;
  custom?: boolean;
  items: Word[];
}

export type ClueStyle = 'classic' | 'oneword' | 'charades' | 'accent' | 'sound';

export interface ClueStyleInfo {
  id: ClueStyle;
  name: string;
  emoji: string;
  short: string;
  description: string;
}

export type TimerMode = 'fixed' | 'range';

export interface TimerConfig {
  mode: TimerMode;
  seconds: number;
  min: number;
  max: number;
  hidden: boolean;
}

export interface Player {
  id: string;
  name: string;
  color: PlayerColor;
  score: number;
}

export type Outcome = 'correct' | 'skip';

export interface Result {
  wordId: string;
  text: string;
  outcome: Outcome;
}

export type GameModeId = 'sprint' | 'classic' | 'marathon' | 'referee' | 'daily' | 'online';

export interface HistoryEntry {
  id: string;
  mode: GameModeId;
  playedAt: number;
  title: string;
  summary: string;
  winners: string[];
  correctWords: number;
  skippedWords: number;
  bestScore?: number;
  details?: { text: string; outcome: Outcome | 'unused' }[];
}

export interface DailyRecord {
  best: number;
  plays: number;
}

export interface AppSettings {
  sound: boolean;
  haptics: boolean;
  showAdult: boolean;
}

export interface LocalStats {
  games: number;
  wordsCorrect: number;
  wordsSkipped: number;
  bestSprint: number;
  bestSprintAt: number | null;
  bestDaily: number;
  bestDailyDate: string | null;
  dailyStreak: number;
}
