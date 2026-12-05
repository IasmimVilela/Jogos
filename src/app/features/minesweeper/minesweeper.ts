import { Component, computed, signal } from '@angular/core';
import { GameMenu } from '../../shared/game-menu/game-menu';
import {
  createMinesweeperGame,
  MineCell,
  MINE_COUNT,
  revealCell,
  toggleFlag,
} from './minesweeper-rules';

type ActionMode = 'reveal' | 'flag';

@Component({
  imports: [GameMenu],
  selector: 'app-minesweeper',
  styleUrl: './minesweeper.css',
  templateUrl: './minesweeper.html',
})
export class Minesweeper {
  protected readonly game = signal(createMinesweeperGame());
  protected readonly actionMode = signal<ActionMode>('reveal');
  protected readonly remainingMines = computed(
    () => MINE_COUNT - this.game().cells.flat().filter((cell) => cell.flagged).length,
  );
  protected readonly statusMessage = computed(() => {
    switch (this.game().status) {
      case 'won':
        return 'Você venceu! Todas as casas seguras foram abertas.';
      case 'lost':
        return 'Fim de jogo! Uma mina explodiu.';
      default:
        return 'Abra as casas e evite as minas.';
    }
  });

  protected startNewGame(): void {
    this.game.set(createMinesweeperGame());
    this.actionMode.set('reveal');
  }

  protected setActionMode(mode: ActionMode): void {
    this.actionMode.set(mode);
  }

  protected selectCell(cell: MineCell): void {
    if (this.actionMode() === 'flag') {
      this.game.update((game) => toggleFlag(game, cell.row, cell.column));
      return;
    }

    this.game.update((game) => revealCell(game, cell.row, cell.column));
  }

  protected flagCell(event: MouseEvent, cell: MineCell): void {
    event.preventDefault();
    this.game.update((game) => toggleFlag(game, cell.row, cell.column));
  }

  protected cellLabel(cell: MineCell): string {
    const position = `linha ${cell.row + 1}, coluna ${cell.column + 1}`;
    if (cell.flagged) {
      return `Bandeira, ${position}`;
    }
    if (cell.hasMine && (cell.revealed || this.game().status !== 'playing')) {
      return `Mina, ${position}`;
    }
    if (cell.revealed) {
      return cell.adjacentMines > 0
        ? `${cell.adjacentMines} minas próximas, ${position}`
        : `Casa vazia, ${position}`;
    }
    return `Casa fechada, ${position}`;
  }
}
