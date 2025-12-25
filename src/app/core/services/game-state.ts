import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { UserProgress, INITIAL_PROGRESS } from '../models/user-progress';

const STORAGE_KEY = 'angul-it-progress';

@Injectable({
  providedIn: 'root',
})
export class GameStateService {
  private progressSubject: BehaviorSubject<UserProgress>;

  constructor() {
    const savedProgress = this.loadFromStorage();
    this.progressSubject = new BehaviorSubject<UserProgress>(savedProgress || INITIAL_PROGRESS);
  }

  private loadFromStorage(): UserProgress | null {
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
    return null;
  }

  private saveToStorage(progress: UserProgress): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      console.error('Error saving progress to storage:', error);
    }
  }

  resetGame(): void {
    localStorage.removeItem(STORAGE_KEY);
    const newProgress = { ...INITIAL_PROGRESS, startTime: new Date() };
    this.progressSubject.next(newProgress);
    this.saveToStorage(newProgress);
  }

  getCurrentProgress(): UserProgress {
    return this.progressSubject.value;
  }

  isGameComplete(): boolean {
    return this.progressSubject.value.isComplete;
  }
}
