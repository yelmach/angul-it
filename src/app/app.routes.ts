import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home';
import { CaptchaComponent } from './features/captcha/captcha';
import { ResultComponent } from './features/result/result';
import { resultGuard } from './core/guards/result-guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    component: HomeComponent,
  },
  {
    path: 'challenge',
    component: CaptchaComponent,
  },
  {
    path: 'result',
    component: ResultComponent,
    canActivate: [resultGuard],
  },
  {
    path: '**',
    redirectTo: '/home',
  },
];
