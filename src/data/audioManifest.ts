import type { GameId, Language } from '../types';

export type AudioKey =
  | 'welcome'
  | 'correct'
  | 'try-again'
  | 'praise-noah'
  | 'break-reminder'
  | string;

const folderByGame: Record<GameId, string> = {
  animals: 'animal-rescue',
  market: 'supermarket',
  carwash: 'car-wash',
  doctor: 'doctor',
  ocean: 'ocean',
};

const commonKeys = ['welcome', 'correct', 'try-again', 'praise-noah', 'break-reminder'];

export function audioPath(key: AudioKey, language: Language, game?: GameId): string {
  const folder = game ? folderByGame[game] : commonKeys.includes(key) ? 'common' : 'instructions';
  return `/audio/${folder}/${key}-${language}.mp3`;
}

export const audioChecklist = {
  common: commonKeys,
  animals: [
    'find-cat', 'find-dog', 'find-cow', 'find-chicken', 'find-duck', 'find-horse',
    'find-lion', 'find-elephant', 'find-monkey', 'find-giraffe', 'find-zebra',
    'find-rabbit', 'find-fish', 'find-turtle', 'find-dolphin', 'find-whale',
    'find-sheep', 'find-pig', 'find-parrot', 'find-butterfly',
  ],
  market: ['find-apple', 'find-banana', 'find-carrot', 'find-orange', 'find-broccoli', 'find-strawberry'],
  carwash: ['wash-car', 'choose-soap', 'spray-water', 'wipe-car', 'find-bus', 'find-ambulance', 'find-firetruck'],
  doctor: ['check-teddy', 'find-stethoscope', 'wash-hands', 'brush-teeth'],
  ocean: [
    'find-fish', 'find-shark', 'find-dolphin', 'find-turtle', 'find-octopus',
    'find-crab', 'find-seahorse', 'find-starfish', 'find-whale', 'find-jellyfish',
  ],
  rewards: ['praise-noah'],
} as const;
