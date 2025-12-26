import { Challenge } from './challenge';

export interface UserProgress {
  currentStage: number;
  totalStages: number;
  completedChallenges: Challenge[];
  score: number;
  startTime: Date;
  isComplete: boolean;
}

export const INITIAL_PROGRESS: UserProgress = {
  currentStage: 1,
  totalStages: 5,
  completedChallenges: [],
  score: 0,
  startTime: new Date(),
  isComplete: false,
};
