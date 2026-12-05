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
  {
    path: 'damas',
    title: 'Damas — Jogaí',
    loadComponent: () => import('./features/checkers/checkers').then((module) => module.Checkers),
  },
  {
    path: 'xadrez',
    title: 'Xadrez — Jogaí',
    loadComponent: () => import('./features/chess/chess').then((module) => module.ChessGame),
  },
  {
    path: 'paciencia',
    title: 'Paciência — Jogaí',
    loadComponent: () =>
      import('./features/solitaire/solitaire').then((module) => module.Solitaire),
  },
  {
    path: 'campo-minado',
    title: 'Campo Minado — Jogaí',
    loadComponent: () =>
      import('./features/minesweeper/minesweeper').then((module) => module.Minesweeper),
  },
  { path: '**', redirectTo: '' },
];
