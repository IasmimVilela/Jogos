import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Minesweeper } from './minesweeper';
import {
  createMinesweeperGame,
  MINE_COUNT,
  revealCell,
  toggleFlag,
} from './minesweeper-rules';

describe('Minesweeper rules', () => {
  it('creates a 9 by 9 board and places ten mines after the first opening', () => {
    const initial = createMinesweeperGame();
    expect(initial.minesPlaced).toBe(false);
    expect(initial.cells.flat().every((cell) => !cell.hasMine)).toBe(true);

    const game = revealCell(initial, 4, 4, () => 0);

    expect(game.cells).toHaveLength(9);
    expect(game.cells.flat()).toHaveLength(81);
    expect(game.cells.flat().filter((cell) => cell.hasMine)).toHaveLength(MINE_COUNT);
    expect(game.cells[4][4]).toMatchObject({ revealed: true, adjacentMines: 0 });
    expect(game.cells.slice(3, 6).flatMap((row) => row.slice(3, 6)).every((cell) => !cell.hasMine)).toBe(
      true,
    );
    expect(initial.minesPlaced).toBe(false);
  });

  it('toggles flags without revealing flagged cells', () => {
    const initial = createMinesweeperGame();
    const flagged = toggleFlag(initial, 0, 0);
    const revealAttempt = revealCell(flagged, 0, 0, () => 0);

    expect(flagged.cells[0][0].flagged).toBe(true);
    expect(revealAttempt).toBe(flagged);
    expect(flagged.minesPlaced).toBe(false);
  });

  it('ends the game when a mine is opened', () => {
    let game = revealCell(createMinesweeperGame(), 4, 4, () => 0);
    const mine = game.cells.flat().find((cell) => cell.hasMine);
    expect(mine).toBeDefined();
    if (!mine) {
      return;
    }

    game = revealCell(game, mine.row, mine.column);

    expect(game.status).toBe('lost');
    expect(game.explodedCell).toEqual({ row: mine.row, column: mine.column });
  });

  it('wins after every safe cell has been revealed', () => {
    let game = revealCell(createMinesweeperGame(), 4, 4, () => 0);
    const safeCells = game.cells.flat().filter((cell) => !cell.hasMine);

    for (const cell of safeCells) {
      game = revealCell(game, cell.row, cell.column);
    }

    expect(game.status).toBe('won');
  });
});

describe('Minesweeper screen', () => {
  it('renders the board and opens a cell when selected', async () => {
    await TestBed.configureTestingModule({
      imports: [Minesweeper],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(Minesweeper);
    fixture.detectChanges();

    const cells = fixture.nativeElement.querySelectorAll('.mine-cell') as NodeListOf<HTMLButtonElement>;
    expect(cells).toHaveLength(81);
    cells[0].click();
    fixture.detectChanges();

    expect(cells[0].classList.contains('revealed-cell')).toBe(true);
  });
});
