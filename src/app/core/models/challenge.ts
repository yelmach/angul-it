export enum ChallengeType {
  IMAGE_SELECTION = 'image-selection',
  TEXT_VERIFICATION = 'text-verification',
  MATH_EQUATION = 'math-equation',
}

export interface ImageData {
  id: string;
  url: string;
  isTarget: boolean;
}

export interface Challenge {
  id: string;
  type: ChallengeType;
  stage: number;
  question: string;
  data: any; // Challenge data (ImageData[], string for text, equation string)
  answer: any; // string[] for images, string for text, number for math
  attempts: number;
}
