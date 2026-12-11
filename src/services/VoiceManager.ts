import { audioPath, type AudioKey } from '../data/audioManifest';
import type { GameId, Language } from '../types';

class VoiceManagerService {
  private currentAudio: HTMLAudioElement | null = null;
  private currentCleanup: (() => void) | null = null;
  private playbackId = 0;
  private volume = 0.8;

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.currentAudio) this.currentAudio.volume = this.volume;
  }

  stop() {
    this.playbackId += 1;
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    this.currentCleanup?.();
    this.currentCleanup = null;
  }

  async play(key: AudioKey, language: Language, game?: GameId): Promise<void> {
    this.stop();
    const id = this.playbackId;
    const src = `${import.meta.env.BASE_URL}${audioPath(key, language, game).replace(/^\//, '')}`;
    return new Promise((resolve) => {
      const audio = new Audio(src);
      audio.volume = this.volume;
      this.currentAudio = audio;
      const finish = () => {
        audio.removeEventListener('ended', finish);
        audio.removeEventListener('error', missing);
        if (this.playbackId === id) {
          this.currentAudio = null;
          this.currentCleanup = null;
        }
        resolve();
      };
      const missing = () => {
        if (import.meta.env.DEV) console.warn(`[VoiceManager] Human recording not found: ${src}`);
        finish();
      };
      this.currentCleanup = finish;
      audio.addEventListener('ended', finish, { once: true });
      audio.addEventListener('error', missing, { once: true });
      void audio.play().catch(missing);
    });
  }

  async preload(paths: string[]) {
    await Promise.all(paths.map(async (path) => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`);
        if (!response.ok && import.meta.env.DEV) {
          console.warn(`[VoiceManager] Human recording not found: ${path}`);
        }
      } catch {
        if (import.meta.env.DEV) console.warn(`[VoiceManager] Could not preload recording: ${path}`);
      }
    }));
  }
}

export const VoiceManager = new VoiceManagerService();
