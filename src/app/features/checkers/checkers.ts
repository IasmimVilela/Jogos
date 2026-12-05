import { Component, computed, signal } from '@angular/core';
import { GameMenu } from '../../shared/game-menu/game-menu';
import {
  Board,
  createInitialBoard,
  getCapturesForPiece,
  getLegalMoves,
  Move,
  Piece,
  Position,
  Side,
} from './checkers-rules';

interface BoardSquare {
  index: number;
  row: number;
  column: number;
  piece: Piece | null;
}

@Component({
  imports: [GameMenu],
  selector: 'app-checkers',
  styleUrl: './checkers.css',
  templateUrl: './checkers.html',
})
export class Checkers {
  protected readonly board = signal<Board>(createInitialBoard());
  protected readonly currentPlayer = signal<Side>('light');
  protected readonly selected = signal<Position | null>(null);
  protected readonly forcedPiece = signal<Position | null>(null);
  protected readonly squares = computed<BoardSquare[]>(() =>
    this.board().flatMap((row, rowIndex) =>
      row.map((piece, columnIndex) => ({
        index: rowIndex * 8 + columnIndex,
        row: rowIndex,
        column: columnIndex,
        piece,
      })),
    ),
  );
  protected readonly legalMoves = computed(() => {
    const forcedPiece = this.forcedPiece();
    return forcedPiece
      ? getCapturesForPiece(this.board(), this.currentPlayer(), forcedPiece)
      : getLegalMoves(this.board(), this.currentPlayer());
  });
  protected readonly winner = computed<Side | null>(() => {
    const board = this.board();
    const pieces = board.flat();

    if (!pieces.some((piece) => piece?.side === this.currentPlayer())) {
      return this.opponentOf(this.currentPlayer());
    }

    return this.legalMoves().length === 0 ? this.opponentOf(this.currentPlayer()) : null;
  });
  protected readonly lightPieces = computed(
    () =>
      this.board()
        .flat()
        .filter((piece) => piece?.side === 'light').length,
  );
  protected readonly darkPieces = computed(
    () =>
      this.board()
        .flat()
        .filter((piece) => piece?.side === 'dark').length,
  );

  protected isSelected(square: BoardSquare): boolean {
    const selected = this.selected();
    return selected?.row === square.row && selected.column === square.column;
  }

  protected isLegalDestination(square: BoardSquare): boolean {
    return this.legalMoves().some(
      (move) =>
        move.from.row === this.selected()?.row &&
        move.from.column === this.selected()?.column &&
        move.to.row === square.row &&
        move.to.column === square.column,
    );
  }

  protected selectSquare(square: BoardSquare): void {
    if (this.winner()) {
      return;
    }

    const selected = this.selected();
    const move = selected
      ? this.legalMoves().find(
          (legalMove) =>
            legalMove.from.row === selected.row &&
            legalMove.from.column === selected.column &&
            legalMove.to.row === square.row &&
            legalMove.to.column === square.column,
        )
      : undefined;

    if (move) {
      this.playMove(move);
      return;
    }

    if (
      square.piece?.side === this.currentPlayer() &&
      (!this.forcedPiece() ||
        (this.forcedPiece()?.row === square.row && this.forcedPiece()?.column === square.column))
    ) {
      this.selected.set({ row: square.row, column: square.column });
    } else if (!this.forcedPiece()) {
      this.selected.set(null);
    }
  }

  protected reset(): void {
    this.board.set(createInitialBoard());
    this.currentPlayer.set('light');
    this.selected.set(null);
    this.forcedPiece.set(null);
  }

  protected playerName(side: Side): string {
    return side === 'light' ? 'Claras' : 'Escuras';
  }

  private playMove(move: Move): void {
    const nextBoard = this.board().map((row) => [...row]);
    const piece = nextBoard[move.from.row][move.from.column];
    if (!piece) {
      return;
    }

    nextBoard[move.from.row][move.from.column] = null;
    if (move.captured) {
      nextBoard[move.captured.row][move.captured.column] = null;
    }

    const reachedPromotionRow = !piece.king && move.to.row === (piece.side === 'light' ? 0 : 7);
    const movedPiece = reachedPromotionRow ? { ...piece, king: true } : piece;
    nextBoard[move.to.row][move.to.column] = movedPiece;
    this.board.set(nextBoard);
    this.selected.set(null);

    const nextPosition = move.to;
    const nextCaptures =
      move.captured && !reachedPromotionRow
        ? getCapturesForPiece(nextBoard, this.currentPlayer(), nextPosition)
        : [];

    if (nextCaptures.length > 0) {
      this.selected.set(nextPosition);
      this.forcedPiece.set(nextPosition);
      return;
    }

    this.forcedPiece.set(null);
    this.currentPlayer.update((side) => this.opponentOf(side));
  }

  private opponentOf(side: Side): Side {
    return side === 'light' ? 'dark' : 'light';
  }
}
