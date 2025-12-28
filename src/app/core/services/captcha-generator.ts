import { Injectable } from '@angular/core';
import { Challenge, ChallengeType } from '../models/challenge';

@Injectable({
  providedIn: 'root',
})
export class CaptchaGenerator {
  private lastType: ChallengeType | null = null;

  reset(): void {
    this.lastType = null;
  }

  generateChallenge(currentStage: number): Challenge {
    const types = [
      ChallengeType.IMAGE_SELECTION,
      ChallengeType.MATH_EQUATION,
      ChallengeType.TEXT_VERIFICATION,
    ];

    const availableTypes = this.lastType ? types.filter((t) => t !== this.lastType) : types;

    const randomIndex = Math.floor(Math.random() * availableTypes.length);
    const selectedType = availableTypes[randomIndex];

    this.lastType = selectedType;

    const id = `stage-${currentStage}-${Date.now()}`;

    switch (selectedType) {
      case ChallengeType.MATH_EQUATION:
        return this.generateMathChallenge(id, currentStage);
      case ChallengeType.TEXT_VERIFICATION:
        return this.generateTextChallenge(id, currentStage);
      case ChallengeType.IMAGE_SELECTION:
        return this.generateImageChallenge(id, currentStage);
      default:
        return this.generateMathChallenge(id, currentStage);
    }
  }

  private generateMathChallenge(id: string, stage: number): Challenge {
    const num1 = Math.floor(Math.random() * 15) + 10;
    const num2 = Math.floor(Math.random() * 10) + 7;
    const num3 = Math.floor(Math.random() * 8) + 3;
    const op1 = Math.random() > 0.5 ? '+' : '-';
    const op2 = Math.random() > 0.5 ? '+' : '-';

    let equation = `${num1} ${op1} ${num2} ${op2} ${num3}`;

    let result = num1;
    result = op1 === '+' ? result + num2 : result - num2;
    result = op2 === '+' ? result + num3 : result - num3;
    let answer = result;

    return {
      id,
      type: ChallengeType.MATH_EQUATION,
      stage,
      question: `Solve the equation below`,
      data: equation,
      answer: answer,
      attempts: 0,
    };
  }

  private generateTextChallenge(id: string, stage: number): Challenge {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    const length = 5 + Math.floor(stage / 2);

    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return {
      id,
      type: ChallengeType.TEXT_VERIFICATION,
      stage,
      question: 'Enter the text below',
      data: result,
      answer: result,
      attempts: 0,
    };
  }

  private generateImageChallenge(id: string, stage: number): Challenge {
    const availableSets = [
      { id: 'set2', name: 'Monsters' },
      { id: 'set3', name: 'Robots' },
      { id: 'set4', name: 'Cats' },
      { id: 'set5', name: 'Humans' },
      { id: 'set6', name: 'Gorillas' },
    ];

    const targetIndex = Math.floor(Math.random() * availableSets.length);
    const targetSet = availableSets[targetIndex];

    const distractorSets = availableSets.filter((s) => s.id !== targetSet.id);

    const grid = [];
    let correctCount = 0;

    for (let i = 0; i < 9; i++) {
      const isTarget = Math.random() > 0.4;
      const randomString = Math.random().toString(36).substring(7);

      let url = '';

      if (isTarget) {
        url = `https://robohash.org/${randomString}?set=${targetSet.id}&size=150x150`;
        correctCount++;
      } else {
        const randomDistractorSet = distractorSets[Math.floor(Math.random() * 4)];
        url = `https://robohash.org/${randomString}?set=${randomDistractorSet.id}&size=150x150`;
      }

      grid.push({
        id: `img-${i}`,
        url: url,
        isTarget: isTarget,
      });
    }

    if (correctCount === 0) {
      const randomString1 = Math.random().toString(36).substring(7);
      grid[0].url = `https://robohash.org/${randomString1}?set=${targetSet.id}&size=150x150`;
      grid[0].isTarget = true;

      const randomString2 = Math.random().toString(36).substring(7);
      grid[5].url = `https://robohash.org/${randomString2}?set=${targetSet.id}&size=150x150`;
      grid[5].isTarget = true;
    }

    return {
      id,
      type: ChallengeType.IMAGE_SELECTION,
      stage,
      question: `Select all images containing ${targetSet.name.toUpperCase()}`,
      data: grid,
      answer: grid.filter((i) => i.isTarget).map((i) => i.id),
      attempts: 0,
    };
  }
}
