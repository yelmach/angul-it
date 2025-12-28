import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { Router } from '@angular/router';
import { GameStateService } from '../../core/services/game-state';
import { CaptchaGenerator } from '../../core/services/captcha-generator';
import { Challenge, ChallengeType } from '../../core/models/challenge';
import { MathEquation } from './challenges/math-equation/math-equation';
import { TextVerification } from './challenges/text-verification/text-verification';
import { ImageSelection } from './challenges/image-selection/image-selection';

@Component({
  selector: 'app-captcha',
  standalone: true,
  imports: [MathEquation, TextVerification, ImageSelection],
  templateUrl: './captcha.html',
  styleUrl: './captcha.scss',
})
export class CaptchaComponent implements OnInit {
  private gameState = inject(GameStateService);
  private captchaGen = inject(CaptchaGenerator);
  private router = inject(Router);

  currentChallenge = signal<Challenge | null>(null);
  currentAnswer = signal<string | string[]>('');
  errorMsg = signal<string>('');

  userProgress = this.gameState.userProgress;
  currentPosition = signal<number>(0);

  isHistoryView = computed(() => {
    return this.currentPosition() < this.userProgress().completedChallenges.length;
  });
  canGoBack = computed(() => this.currentPosition() > 0);
  canGoNext = computed(() => {
    if (this.isHistoryView()) return true;

    const answer = this.currentAnswer();

    if (Array.isArray(answer)) {
      return answer.length > 0;
    }

    return !!answer && answer.toString().trim().length > 0;
  });

  ChallengeType = ChallengeType;

  ngOnInit() {
    const completedCount = this.userProgress().completedChallenges.length;
    this.currentPosition.set(completedCount);

    this.loadNewChallenge();
  }

  loadNewChallenge() {
    const p = this.gameState.userProgress();

    if (p.isComplete) {
      this.router.navigate(['/result']);
      return;
    }
    let lastType = null;
    if (p.completedChallenges.length > 0) {
      const latestIndex = p.completedChallenges.length;
      lastType = p.completedChallenges[latestIndex - 1].type;
    }

    const challenge = this.captchaGen.generateChallenge(p.currentStage, lastType);
    this.currentChallenge.set(challenge);
    this.currentAnswer.set('');
    this.errorMsg.set('');
  }

  handleAnswer(val: string | string[]) {
    if (this.isHistoryView()) return;
    this.currentAnswer.set(val);
    this.errorMsg.set('');
  }

  onGoBack() {
    if (this.currentPosition() > 0) {
      this.currentPosition.update((p) => p - 1);

      const historyItem = this.userProgress().completedChallenges[this.currentPosition()];
      this.currentChallenge.set(historyItem);

      this.currentAnswer.set(historyItem.answer);
      this.errorMsg.set('');
    }
  }

  onGoNext() {
    if (this.isHistoryView()) {
      const nextIndex = this.currentPosition() + 1;
      const latestIndex = this.userProgress().completedChallenges.length;

      this.currentPosition.set(nextIndex);

      if (nextIndex < latestIndex) {
        const historyItem = this.userProgress().completedChallenges[nextIndex];
        this.currentChallenge.set(historyItem);
        this.currentAnswer.set(historyItem.answer);
      } else {
        this.loadNewChallenge();
      }
      return;
    }

    const challenge = this.currentChallenge();
    const answer = this.currentAnswer();

    if (!challenge) return;

    let isCorrect = false;

    if (challenge.type === ChallengeType.MATH_EQUATION) {
      isCorrect = parseInt(answer as string) === (challenge.answer as number);
    } else if (challenge.type === ChallengeType.TEXT_VERIFICATION) {
      isCorrect = (answer as string).toUpperCase() === (challenge.answer as string).toUpperCase();
    } else if (challenge.type === ChallengeType.IMAGE_SELECTION) {
      const correctIds = challenge.answer as string[];
      const selectedIds = answer as string[];

      isCorrect =
        correctIds.length === selectedIds.length &&
        correctIds.every((id) => selectedIds.includes(id));
    }

    if (isCorrect) {
      this.gameState.completeStage(challenge, 100);
      this.currentPosition.update((p) => p + 1);
      this.loadNewChallenge();
    } else {
      this.errorMsg.set('captcha is not valid.');
    }
  }
}
