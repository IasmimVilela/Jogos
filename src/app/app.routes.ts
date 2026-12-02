import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Jogaí — jogos para jogar junto',
    loadComponent: () => import('./features/home/home').then((module) => module.Home),
  },
  {
    path: 'jogo-da-velha',
    title: 'Jogo da velha — Jogaí',
    loadComponent: () =>
      import('./features/tic-tac-toe/tic-tac-toe').then((module) => module.TicTacToe),
  },
  { path: '**', redirectTo: '' },
];
