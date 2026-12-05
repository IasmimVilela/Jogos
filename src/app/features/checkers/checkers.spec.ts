import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Checkers } from './checkers';
import { Board, createInitialBoard, getLegalMoves } from './checkers-rules';

describe('Checkers rules', () => {
  it('moves a piece and changes the turn', async () => {
    await TestBed.configureTestingModule({
      imports: [Checkers],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(Checkers);
    fixture.detectChanges();
    const squares = fixture.nativeElement.querySelectorAll('button.square') as NodeListOf<HTMLButtonElement>;

    squares[40].click();
    squares[33].click();
    fixture.detectChanges();

    expect(squares[40].querySelector('.piece')).toBeNull();
    expect(squares[33].querySelector('.light-piece')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Vez das peças Escuras');
  });

  it('starts with twelve pieces per side and seven legal opening moves', () => {
    const board = createInitialBoard();

    expect(board.flat().filter((piece) => piece?.side === 'light')).toHaveLength(12);
    expect(board.flat().filter((piece) => piece?.side === 'dark')).toHaveLength(12);
    expect(getLegalMoves(board, 'light')).toHaveLength(7);
  });

  it('forces a capture when one is available', () => {
    const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));
    board[5][0] = { side: 'light', king: false };
    board[4][1] = { side: 'dark', king: false };
    board[5][4] = { side: 'light', king: false };

    const moves = getLegalMoves(board, 'light');

    expect(moves).toHaveLength(1);
    expect(moves[0]).toEqual({
      from: { row: 5, column: 0 },
      to: { row: 3, column: 2 },
      captured: { row: 4, column: 1 },
    });
  });

  it('lets a king land on any empty square beyond a captured piece', () => {
    const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));
    board[6][1] = { side: 'light', king: true };
    board[4][3] = { side: 'dark', king: false };

    const moves = getLegalMoves(board, 'light').filter((move) => move.captured !== null);

    expect(moves.map((move) => move.to)).toEqual([
      { row: 3, column: 4 },
      { row: 2, column: 5 },
      { row: 1, column: 6 },
      { row: 0, column: 7 },
    ]);
  });
});
