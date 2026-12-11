export type Language = 'bm' | 'en';
export type GameId = 'animals' | 'market' | 'carwash' | 'doctor' | 'ocean';

export type LocalizedText = Record<Language, string>;

export interface Choice {
  id: string;
  icon: string;
  label: LocalizedText;
}

export interface Mission {
  id: string;
  prompt: LocalizedText;
  target: string;
  choices: Choice[];
  explanation: LocalizedText;
}

export interface GameLocation {
  id: GameId;
  icon: string;
  color: string;
  scene: string;
  name: LocalizedText;
  description: LocalizedText;
  missions: Mission[];
}

export interface AppSettings {
  language: Language;
  voiceVolume: number;
  musicVolume: number;
  effectsVolume: number;
  narrationEnabled: boolean;
  sessionReminderMinutes: number;
}

export interface Progress {
  stars: number;
  completedActivities: number;
  sessions: number;
  completedMissions: string[];
  recentGames: GameId[];
  stickers: string[];
  sessionStartedAt: number;
}

export interface SavedData {
  settings: AppSettings;
  progress: Progress;
}
