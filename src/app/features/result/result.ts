import { Component, inject, computed } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { GameStateService } from '../../core/services/game-state';

@Component({
  selector: 'app-result',
  standalone: true,
  templateUrl: './result.html',
  styleUrl: './result.scss',
})
export class ResultComponent {
  private gameState = inject(GameStateService);
  private router = inject(Router);

  progress = this.gameState.userProgress;

  totalTime = computed(() => {
    const start = new Date(this.progress().startTime).getTime();
    const end = Date.now();
    const diff = Math.floor((end - start) / 1000);

    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    return `${minutes}m ${seconds}s`;
  });

  accuracy = computed(() => {
    return '100%';
  });

  restart() {
    this.gameState.resetGame();
    this.router.navigate(['/home']);
  }
}
