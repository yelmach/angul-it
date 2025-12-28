import { Component, computed, inject } from '@angular/core';
import { GameStateService } from '../../core/services/game-state';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent {
  hasSavedProgress = computed(() => {
    const p = this.gameState.userProgress();
    return p.currentStage > 1 || p.score > 0;
  });

  gameState = inject(GameStateService);
  router = inject(Router);

  startNewChallenge() {
    this.gameState.resetGame();
    this.router.navigate(['/challenge']);
  }

  continueChallenge() {
    this.router.navigate(['/challenge']);
  }
}
