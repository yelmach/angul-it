export interface UserProgress {
  currentStage: number;
  totalStages: number;
  completedChallenges: string[];
  answers: Record<string, any>;
  score: number;
  startTime: Date;
  isComplete: boolean;
}

export const INITIAL_PROGRESS: UserProgress = {
  currentStage: 1,
  totalStages: 5,
  completedChallenges: [],
  answers: {},
  score: 0,
  startTime: new Date(),
  isComplete: false,
};
