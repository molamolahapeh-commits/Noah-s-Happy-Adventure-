import type { GameId, SavedData } from '../types';

const STORAGE_KEY = 'noahs-happy-adventure-v1';

export const initialData: SavedData = {
  settings: {
    language: 'bm',
    voiceVolume: 0.8,
    musicVolume: 0.35,
    effectsVolume: 0.55,
    narrationEnabled: true,
    sessionReminderMinutes: 20,
  },
  progress: {
    stars: 0,
    completedActivities: 0,
    sessions: 0,
    completedMissions: [],
    recentGames: [],
    stickers: [],
    sessionStartedAt: Date.now(),
  },
};

export function loadSavedData(): SavedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialData;
    const parsed = JSON.parse(raw) as Partial<SavedData>;
    return {
      settings: { ...initialData.settings, ...parsed.settings },
      progress: { ...initialData.progress, ...parsed.progress },
    };
  } catch (error) {
    console.warn('Saved game data could not be read; starting with fresh progress.', error);
    return initialData;
  }
}

export function saveData(data: SavedData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function recordGameSession(game: GameId) {
  const data = loadSavedData();
  const recentGames = [game, ...data.progress.recentGames.filter((item) => item !== game)].slice(0, 5);
  const next = {
    ...data,
    progress: {
      ...data.progress,
      sessions: data.progress.sessions + 1,
      recentGames,
      sessionStartedAt: Date.now(),
    },
  };
  saveData(next);
  return next;
}

export function completeMission(missionId: string, gameId: GameId) {
  const data = loadSavedData();
  const progressId = `${gameId}:${missionId}`;
  const isNew = !data.progress.completedMissions.includes(progressId);
  const completedMissions = isNew
    ? [...data.progress.completedMissions, progressId]
    : data.progress.completedMissions;
  const stickers = isNew && !data.progress.stickers.includes(gameId)
    ? [...data.progress.stickers, gameId]
    : data.progress.stickers;
  const next = {
    ...data,
    progress: {
      ...data.progress,
      stars: data.progress.stars + (isNew ? 1 : 0),
      completedActivities: data.progress.completedActivities + (isNew ? 1 : 0),
      completedMissions,
      stickers,
    },
  };
  saveData(next);
  return next;
}

export function resetSavedData() {
  localStorage.removeItem(STORAGE_KEY);
}
