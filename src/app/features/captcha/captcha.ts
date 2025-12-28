import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { GameStateService } from '../../core/services/game-state';
import { CaptchaGenerator } from '../../core/services/captcha-generator';
import { Challenge, ChallengeType } from '../../core/models/challenge';
import { MathEquation } from './challenges/math-equation/math-equation';
import { TextVerification } from './challenges/text-verification/text-verification';
import { ImageSelection } from './challenges/image-selection/image-selection';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  selector: 'app-captcha',
  standalone: true,
  imports: [ReactiveFormsModule, MathEquation, TextVerification, ImageSelection],
  templateUrl: './captcha.html',
  styleUrl: './captcha.scss',
})
export class CaptchaComponent implements OnInit {
  private gameState = inject(GameStateService);
  private captchaGen = inject(CaptchaGenerator);
  private router = inject(Router);

  currentChallenge = signal<Challenge | null>(null);
  errorMsg = signal<string>('');

  userProgress = this.gameState.userProgress;
  currentPosition = signal<number>(0);

  captchaForm = new FormControl<string | string[]>('', [Validators.required]);
  private isFormValid = toSignal(
    this.captchaForm.statusChanges.pipe(map((status) => status === 'VALID')),
    { initialValue: false }
  );

  isHistoryView = computed(() => {
    return this.currentPosition() < this.userProgress().completedChallenges.length;
  });
  canGoBack = computed(() => this.currentPosition() > 0);
  canGoNext = computed(() => {
    if (this.isHistoryView()) return true;
    return this.isFormValid();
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
    const initialValue = challenge.type === ChallengeType.IMAGE_SELECTION ? [] : '';
    this.captchaForm.reset(initialValue);
    this.updateFormValidators(challenge.type);
    this.errorMsg.set('');
  }

  updateFormValidators(challengeType: ChallengeType) {
    this.captchaForm.clearValidators();

    switch (challengeType) {
      case ChallengeType.MATH_EQUATION:
        this.captchaForm.setValidators([Validators.required, Validators.pattern(/^-?\d+$/)]);
        break;
      case ChallengeType.TEXT_VERIFICATION:
        this.captchaForm.setValidators([
          Validators.required,
          Validators.minLength(3),
          Validators.pattern(/^[A-Za-z0-9]+$/),
        ]);
        break;
      case ChallengeType.IMAGE_SELECTION:
        this.captchaForm.setValidators([Validators.required, Validators.minLength(1)]);
        break;
      default:
        this.captchaForm.setValidators([Validators.required]);
    }

    this.captchaForm.updateValueAndValidity();
  }

  onGoBack() {
    if (this.currentPosition() > 0) {
      this.currentPosition.update((p) => p - 1);

      const historyItem = this.userProgress().completedChallenges[this.currentPosition()];
      this.currentChallenge.set(historyItem);

      this.captchaForm.setValue(historyItem.answer);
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
        this.captchaForm.setValue(historyItem.answer);
      } else {
        this.loadNewChallenge();
      }
      return;
    }

    if (this.captchaForm.invalid) {
      this.captchaForm.markAsTouched();
      return;
    }

    const challenge = this.currentChallenge();
    const answer = this.captchaForm.value;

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
