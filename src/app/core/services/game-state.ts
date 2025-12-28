import { computed, Injectable, signal } from '@angular/core';
import { UserProgress, INITIAL_PROGRESS } from '../models/user-progress';
import { Challenge } from '../models/challenge';

const STORAGE_KEY = 'angul-it-progress';

@Injectable({
  providedIn: 'root',
})
export class GameStateService {
  private _progress = signal<UserProgress>(this.loadFromStorage());

  readonly userProgress = this._progress.asReadonly();
  readonly isGameComplete = computed(() => this._progress().isComplete);
  readonly currentStage = computed(() => this._progress().currentStage);

  private loadFromStorage(): UserProgress {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const progress: UserProgress = JSON.parse(saved);
        progress.startTime = new Date(progress.startTime);
        return progress;
      }
    } catch (error) {
      console.error('Error loading progress from storage:', error);
    }
    return { ...INITIAL_PROGRESS, startTime: new Date() };
  }

  private saveToStorage(progress: UserProgress): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      console.error('Error saving progress to storage:', error);
    }
  }

  updateProgress(updates: Partial<UserProgress>): void {
    this._progress.update((state) => {
      const newState = { ...state, ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      return newState;
    });
  }

  completeStage(challenge: Challenge, points: number): void {
    const current = this._progress();
    const nextStage = current.currentStage + 1;

    this.updateProgress({
      currentStage: nextStage,
      completedChallenges: [...current.completedChallenges, challenge],
      score: current.score + points,
      isComplete: nextStage > current.totalStages,
    });
  }

  resetGame(): void {
    localStorage.removeItem(STORAGE_KEY);
    const newProgress = { ...INITIAL_PROGRESS, startTime: new Date() };
    this._progress.set(newProgress);
    this.saveToStorage(newProgress);
  }
}
