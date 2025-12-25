import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { GameStateService } from '../services/game-state';

export const resultGuard: CanActivateFn = () => {
  const gameState = inject(GameStateService);
  const router = inject(Router);

  if (gameState.isGameComplete()) {
    return true;
  }

  return router.createUrlTree(['/challenge']);
};
