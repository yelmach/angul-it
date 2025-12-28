import { Component, inject, signal, OnInit } from '@angular/core';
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

  ChallengeType = ChallengeType;

  stageInfo = this.gameState.userProgress;

  ngOnInit() {
    this.loadNewChallenge();
  }

  loadNewChallenge() {
    const p = this.gameState.userProgress();

    if (p.isComplete) {
      this.router.navigate(['/result']);
      return;
    }

    const challenge = this.captchaGen.generateChallenge(p.currentStage);
    this.currentChallenge.set(challenge);

    this.currentAnswer.set('');
    this.errorMsg.set('');
  }

  handleAnswer(val: string | string[]) {
    this.currentAnswer.set(val);
    this.errorMsg.set('');
  }

  submit() {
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
      this.loadNewChallenge();
    } else {
      this.errorMsg.set('Verification Failed. Please try again.');
    }
  }
}
