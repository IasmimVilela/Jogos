import { Component, computed, signal } from '@angular/core';
import { GameMenu } from '../../shared/game-menu/game-menu';

type Mark = 'X' | 'O';

const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

@Component({
  imports: [GameMenu],
  selector: 'app-tic-tac-toe',
  styleUrl: './tic-tac-toe.css',
  templateUrl: './tic-tac-toe.html',
})
export class TicTacToe {
  protected readonly board = signal<(Mark | null)[]>(Array(9).fill(null));
  protected readonly currentPlayer = signal<Mark>('X');
  protected readonly winner = computed(() => {
    const cells = this.board();
    const line = WINNING_LINES.find(([first, second, third]) => {
      return (
        cells[first] !== null && cells[first] === cells[second] && cells[first] === cells[third]
      );
    });

    return line ? cells[line[0]] : null;
  });
  protected readonly isDraw = computed(() => !this.winner() && this.board().every(Boolean));
  protected readonly isFinished = computed(() => Boolean(this.winner()) || this.isDraw());

  protected play(index: number): void {
    if (this.board()[index] !== null || this.isFinished()) {
      return;
    }

    const nextBoard = [...this.board()];
    nextBoard[index] = this.currentPlayer();
    this.board.set(nextBoard);

    if (!this.winner()) {
      this.currentPlayer.update((player) => (player === 'X' ? 'O' : 'X'));
    }
  }

  protected reset(): void {
    this.board.set(Array(9).fill(null));
    this.currentPlayer.set('X');
  }
}
